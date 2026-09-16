package com.gymmanagement.service;

import com.gymmanagement.dto.dashboard.RevenuePoint;
import com.gymmanagement.dto.report.PaymentMethodStat;
import com.gymmanagement.dto.report.PlanStatResponse;
import com.gymmanagement.dto.report.ReportResponse;
import com.gymmanagement.dto.report.ReportSummary;
import com.gymmanagement.entity.Membership;
import com.gymmanagement.entity.MembershipPlan;
import com.gymmanagement.entity.Payment;
import com.gymmanagement.entity.enums.MemberStatus;
import com.gymmanagement.entity.enums.PaymentMethod;
import com.gymmanagement.repository.MemberRepository;
import com.gymmanagement.repository.MembershipPlanRepository;
import com.gymmanagement.repository.MembershipRepository;
import com.gymmanagement.repository.PaymentRepository;
import com.gymmanagement.util.MembershipStatusHelper;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.YearMonth;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class ReportService {

    private final MemberRepository memberRepository;
    private final MembershipRepository membershipRepository;
    private final MembershipPlanRepository planRepository;
    private final PaymentRepository paymentRepository;
    private final CurrentUserService currentUserService;

    @Transactional(readOnly = true)
    public ReportResponse buildReport(LocalDate from, LocalDate to) {
        Long gymId = currentUserService.gymId();
        LocalDate today = LocalDate.now();
        LocalDate rangeStart = from == null ? today.withDayOfMonth(1) : from;
        LocalDate rangeEnd = to == null ? today : to;
        if (rangeStart.isAfter(rangeEnd)) {
            LocalDate tmp = rangeStart;
            rangeStart = rangeEnd;
            rangeEnd = tmp;
        }

        BigDecimal rangeRevenue = paymentRepository.sumAmountBetween(gymId, rangeStart, rangeEnd);
        long rangePayments = paymentRepository.countByGymIdAndPaymentDateBetween(gymId, rangeStart, rangeEnd);

        long activeMemberships = membershipStatusCount(gymId, today);
        long expiredMemberships = membershipCountExpired(gymId, today);

        List<MembershipPlan> plans = planRepository.findByGymIdOrderByIdAsc(gymId);
        List<PlanStatResponse> planStats = buildPlanStats(gymId, plans, rangeStart, rangeEnd);
        List<PaymentMethodStat> methodStats = buildMethodStats(gymId, rangeStart, rangeEnd);

        ReportSummary summary = new ReportSummary(
                memberRepository.countByGymId(gymId),
                memberRepository.countByGymIdAndStatus(gymId, MemberStatus.ACTIVE),
                expiredMemberships,
                memberRepository.countByGymIdAndJoiningDateBetween(gymId, rangeStart, rangeEnd),
                rangeRevenue,
                paymentRepository.sumAmountBetween(gymId, YearMonth.now().atDay(1), today),
                rangePayments,
                rangePayments == 0 ? BigDecimal.ZERO : rangeRevenue.divide(
                        BigDecimal.valueOf(rangePayments), 2, java.math.RoundingMode.HALF_UP));

        return new ReportResponse(summary, monthlySeries(gymId, rangeStart, rangeEnd), planStats, methodStats);
    }

    private long membershipStatusCount(Long gymId, LocalDate today) {
        return membershipRepository.findByGymIdOrderByExpiryDateDescIdDesc(gymId).stream()
                .filter(m -> today.equals(m.getExpiryDate())
                        || m.getExpiryDate().isAfter(today))
                .count();
    }

    private long membershipCountExpired(Long gymId, LocalDate today) {
        return membershipRepository.countByGymIdAndExpiryDateBefore(gymId, today);
    }

    private List<RevenuePoint> monthlySeries(Long gymId, LocalDate from, LocalDate to) {
        YearMonth start = YearMonth.from(from);
        YearMonth end = YearMonth.from(to);
        DateTimeFormatter formatter = DateTimeFormatter.ofPattern("MMM");

        List<RevenuePoint> points = new ArrayList<>();
        YearMonth cursor = start;
        while (!cursor.isAfter(end) && points.size() < 24) {
            BigDecimal amount = paymentRepository.sumAmountBetween(
                    gymId, cursor.atDay(1), cursor.atEndOfMonth().isAfter(to) ? to : cursor.atEndOfMonth());
            points.add(new RevenuePoint(cursor.format(formatter) + " " + cursor.getYear() % 100, amount));
            cursor = cursor.plusMonths(1);
        }
        return points;
    }

    private List<PlanStatResponse> buildPlanStats(Long gymId, List<MembershipPlan> plans,
                                                  LocalDate from, LocalDate to) {
        List<Membership> memberships = membershipRepository.findByGymIdOrderByExpiryDateDescIdDesc(gymId);
        Map<Long, Long> activeByPlan = new HashMap<>();
        Map<Long, Long> totalByPlan = new HashMap<>();
        LocalDate today = LocalDate.now();

        for (Membership m : memberships) {
            Long planId = m.getPlan().getId();
            totalByPlan.merge(planId, 1L, Long::sum);
            MembershipStatusHelper.computeStatus(m, today);
            if (!m.getExpiryDate().isBefore(today)) {
                activeByPlan.merge(planId, 1L, Long::sum);
            }
        }

        Map<Long, BigDecimal> revenueByPlan = new HashMap<>();
        for (Payment p : paymentListBetween(gymId, from, to)) {
            if (p.getMembership() != null && p.getMembership().getPlan() != null) {
                Long planId = p.getMembership().getPlan().getId();
                revenueByPlan.merge(planId, p.getAmount(), BigDecimal::add);
            }
        }

        List<PlanStatResponse> result = new ArrayList<>();
        for (MembershipPlan plan : plans) {
            result.add(new PlanStatResponse(
                    plan.getId(),
                    plan.getName(),
                    activeByPlan.getOrDefault(plan.getId(), 0L),
                    totalByPlan.getOrDefault(plan.getId(), 0L),
                    revenueByPlan.getOrDefault(plan.getId(), BigDecimal.ZERO)));
        }
        return result;
    }

    private List<PaymentMethodStat> buildMethodStats(Long gymId, LocalDate from, LocalDate to) {
        Map<PaymentMethod, Long> counts = new LinkedHashMap<>();
        Map<PaymentMethod, BigDecimal> amounts = new LinkedHashMap<>();
        for (PaymentMethod method : PaymentMethod.values()) {
            counts.put(method, 0L);
            amounts.put(method, BigDecimal.ZERO);
        }

        for (Payment p : paymentListBetween(gymId, from, to)) {
            counts.merge(p.getPaymentMethod(), 1L, Long::sum);
            amounts.merge(p.getPaymentMethod(), p.getAmount(), BigDecimal::add);
        }

        return counts.entrySet().stream()
                .map(e -> new PaymentMethodStat(e.getKey().name(), e.getValue(), amounts.get(e.getKey())))
                .toList();
    }

    private List<Payment> paymentListBetween(Long gymId, LocalDate from, LocalDate to) {
        return paymentRepository.findByGymIdAndPaymentDateBetweenOrderByPaymentDateDesc(gymId, from, to);
    }
}