package com.gymmanagement.service;

import com.gymmanagement.dto.dashboard.DashboardStatistics;
import com.gymmanagement.dto.dashboard.ExpiringMembershipResponse;
import com.gymmanagement.dto.dashboard.MembershipStatusOverview;
import com.gymmanagement.dto.dashboard.RevenuePoint;
import com.gymmanagement.dto.payment.PaymentResponse;
import com.gymmanagement.entity.Membership;
import com.gymmanagement.entity.enums.MemberStatus;
import com.gymmanagement.entity.enums.MembershipStatus;
import com.gymmanagement.repository.MemberRepository;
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
import java.util.Comparator;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class DashboardService {

    private final MemberRepository memberRepository;
    private final MembershipRepository membershipRepository;
    private final PaymentRepository paymentRepository;
    private final CurrentUserService currentUserService;
    private final MembershipService membershipService;

    @Transactional(readOnly = true)
    public DashboardStatistics statistics() {
        Long gymId = currentUserService.gymId();
        LocalDate today = LocalDate.now();
        YearMonth currentMonth = YearMonth.from(today);
        LocalDate monthStart = currentMonth.atDay(1);
        LocalDate weekStart = today.minusDays(today.getDayOfWeek().getValue() - 1);

        List<Membership> allMemberships = membershipRepository.findByGymIdOrderByExpiryDateDescIdDesc(gymId);
        Map<Long, Membership> latestByMember = latestMembershipPerMember(allMemberships);
        MembershipStatusOverview overview = buildStatusOverview(latestByMember);

        return new DashboardStatistics(
                memberRepository.countByGymId(gymId),
                memberRepository.countByGymIdAndStatus(gymId, MemberStatus.ACTIVE),
                memberRepository.countByGymIdAndStatus(gymId, MemberStatus.INACTIVE),
                overview.expired(),
                overview.expiringSoon(),
                memberRepository.countByGymIdAndJoiningDateBetween(gymId, monthStart, today),
                overview.active(),
                paymentRepository.sumAmountBetween(gymId, LocalDate.of(1970, 1, 1), today),
                paymentRepository.sumAmountBetween(gymId, monthStart, today),
                paymentRepository.sumAmountBetween(gymId, weekStart, today),
                paymentRepository.sumAmountBetween(gymId, today, today));
    }

    @Transactional(readOnly = true)
    public List<RevenuePoint> monthlyRevenue() {
        Long gymId = currentUserService.gymId();
        List<RevenuePoint> points = new ArrayList<>();
        YearMonth start = YearMonth.now().minusMonths(11);
        DateTimeFormatter formatter = DateTimeFormatter.ofPattern("MMM");

        for (int i = 0; i < 12; i++) {
            YearMonth ym = start.plusMonths(i);
            BigDecimal amount = paymentRepository.sumAmountBetween(
                    gymId, ym.atDay(1), ym.atEndOfMonth());
            points.add(new RevenuePoint(ym.format(formatter) + " " + ym.getYear() % 100, amount));
        }
        return points;
    }

    @Transactional(readOnly = true)
    public List<PaymentResponse> recentPayments() {
        return paymentRepository.findTop10ByGymIdOrderByPaymentDateDescIdDesc(currentUserService.gymId())
                .stream()
                .map(p -> new PaymentResponse(
                        p.getId(),
                        p.getTransactionReference(),
                        p.getMember().getId(),
                        p.getMember().getMemberCode(),
                        p.getMember().getFullName(),
                        p.getMember().getPhone(),
                        p.getMembership() == null ? null : p.getMembership().getId(),
                        p.getAmount(),
                        p.getPaymentDate(),
                        p.getPaymentMethod(),
                        p.getTransactionReference(),
                        p.getNotes(),
                        p.getReceivedBy() == null ? null : p.getReceivedBy().getName(),
                        p.getCreatedAt()))
                .toList();
    }

    @Transactional(readOnly = true)
    public List<ExpiringMembershipResponse> expiringMemberships() {
        Long gymId = currentUserService.gymId();
        LocalDate today = LocalDate.now();
        return membershipService.findByGymAndExpiryBetween(gymId, today,
                        today.plusDays(MembershipStatusHelper.EXPIRING_SOON_DAYS)).stream()
                .filter(m -> MembershipStatusHelper.computeStatus(m, today) != MembershipStatus.CANCELLED)
                .map(m -> new ExpiringMembershipResponse(
                        m.getId(),
                        m.getMember().getId(),
                        m.getMember().getMemberCode(),
                        m.getMember().getFullName(),
                        m.getMember().getPhone(),
                        m.getPlan().getName(),
                        m.getExpiryDate(),
                        MembershipStatusHelper.daysRemaining(m.getExpiryDate(), today)))
                .toList();
    }

    @Transactional(readOnly = true)
    public MembershipStatusOverview statusOverview() {
        Long gymId = currentUserService.gymId();
        List<Membership> all = membershipRepository.findByGymIdOrderByExpiryDateDescIdDesc(gymId);
        return buildStatusOverview(latestMembershipPerMember(all));
    }

    private Map<Long, Membership> latestMembershipPerMember(List<Membership> memberships) {
        Map<Long, Membership> latest = new HashMap<>();
        for (Membership m : memberships) {
            latest.putIfAbsent(m.getMember().getId(), m);
        }
        return latest;
    }

    private MembershipStatusOverview buildStatusOverview(Map<Long, Membership> latestByMember) {
        long active = 0;
        long expiringSoon = 0;
        long expired = 0;
        long cancelled = 0;
        LocalDate today = LocalDate.now();

        for (Map.Entry<Long, Membership> entry : latestByMember.entrySet()) {
            switch (MembershipStatusHelper.computeStatus(entry.getValue(), today)) {
                case ACTIVE -> active++;
                case EXPIRING_SOON -> expiringSoon++;
                case EXPIRED -> expired++;
                case CANCELLED -> cancelled++;
            }
        }
        return new MembershipStatusOverview(active, expiringSoon, expired, cancelled);
    }
}