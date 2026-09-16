package com.gymmanagement.service;

import com.gymmanagement.dto.membership.MembershipCreateRequest;
import com.gymmanagement.dto.membership.MembershipRenewRequest;
import com.gymmanagement.dto.membership.MembershipResponse;
import com.gymmanagement.dto.membership.PaymentOnMembership;
import com.gymmanagement.entity.Gym;
import com.gymmanagement.entity.Member;
import com.gymmanagement.entity.Membership;
import com.gymmanagement.entity.MembershipPlan;
import com.gymmanagement.entity.Notification;
import com.gymmanagement.entity.Payment;
import com.gymmanagement.entity.User;
import com.gymmanagement.entity.enums.ActivityType;
import com.gymmanagement.entity.enums.MembershipStatus;
import com.gymmanagement.entity.enums.NotificationType;
import com.gymmanagement.entity.enums.PaymentMethod;
import com.gymmanagement.exception.BadRequestException;
import com.gymmanagement.exception.ResourceNotFoundException;
import com.gymmanagement.repository.MemberRepository;
import com.gymmanagement.repository.MembershipPlanRepository;
import com.gymmanagement.repository.MembershipRepository;
import com.gymmanagement.repository.PaymentRepository;
import com.gymmanagement.util.MembershipStatusHelper;
import com.gymmanagement.util.PagedResponse;
import jakarta.persistence.criteria.Join;
import jakarta.persistence.criteria.JoinType;
import jakarta.persistence.criteria.Predicate;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;

@Service
@RequiredArgsConstructor
public class MembershipService {

    private final MembershipRepository membershipRepository;
    private final MemberRepository memberRepository;
    private final MembershipPlanRepository planRepository;
    private final PaymentRepository paymentRepository;
    private final CurrentUserService currentUserService;
    private final ActivityLogService activityLogService;
    private final NotificationService notificationService;

    @Transactional(readOnly = true)
    public PagedResponse<MembershipResponse> list(String search, String status, Long planId,
                                                  String sortBy, String sortDir, int page, int size) {
        Long gymId = currentUserService.gymId();
        Specification<Membership> spec = buildSpec(gymId, search, status, planId);
        Sort sort = Sort.by(Sort.Direction.fromString("desc".equalsIgnoreCase(sortDir) ? "DESC" : "ASC"),
                "expiryDate".equals(sortBy) ? "expiryDate" : "startDate");
        Pageable pageable = PageRequest.of(Math.max(page, 0), Math.min(size, 100), sort);

        Page<Membership> result = membershipRepository.findAll(spec, pageable);
        List<MembershipResponse> content = result.getContent().stream().map(this::toResponse).toList();
        return PagedResponse.of(content, pageable.getPageNumber(), pageable.getPageSize(),
                result.getTotalElements());
    }

    @Transactional(readOnly = true)
    public List<MembershipResponse> history(Long memberId) {
        Long gymId = currentUserService.gymId();
        List<Membership> memberships = membershipRepository
                .findByGymIdAndMemberIdOrderByStartDateDesc(gymId, memberId);
        if (memberships.isEmpty() && !memberRepository.existsById(memberId)) {
            throw new ResourceNotFoundException("Member", memberId);
        }
        return memberships.stream().map(this::toResponse).toList();
    }

    @Transactional
    public MembershipResponse create(MembershipCreateRequest request) {
        Gym gym = currentUserService.gym();
        Member member = findMember(gym.getId(), request.memberId());
        MembershipPlan plan = findPlan(gym.getId(), request.planId());
        if (!plan.isActive()) {
            throw new BadRequestException("Selected plan is deactivated");
        }

        BigDecimal amount = request.amount() == null ? plan.getPrice() : request.amount();
        LocalDate startDate = request.startDate();
        Membership membership = new Membership();
        membership.setGym(gym);
        membership.setMember(member);
        membership.setPlan(plan);
        membership.setStartDate(startDate);
        membership.setExpiryDate(calculateExpiry(startDate, plan));
        membership.setAmount(amount);
        membership.setStatus(snapshotStatus(startDate));

        membership = membershipRepository.save(membership);

        Payment payment = null;
        if (request.payment() != null && StringUtils.hasText(request.payment().paymentMethod())) {
            payment = recordPayment(gym, member, membership, amount,
                    PaymentMethod.valueOf(request.payment().paymentMethod()),
                    request.payment().transactionReference(),
                    request.payment().notes() == null ? "Membership " + plan.getName() : request.payment().notes());
        }

        User user = currentUserService.user();
        activityLogService.log(gym, user, ActivityType.MEMBERSHIP_CREATED,
                user.getName() + " assigned " + plan.getName() + " membership to " + member.getFullName(),
                "Membership", membership.getId());

        notificationService.create(gym, NotificationType.MEMBERSHIP_RENEWED,
                "Membership created",
                member.getFullName() + " joined with " + plan.getName() + " plan (valid until "
                        + membership.getExpiryDate() + ").");

        return toResponse(membership);
    }

    @Transactional
    public MembershipResponse renew(Long membershipId, MembershipRenewRequest request) {
        Gym gym = currentUserService.gym();
        Membership previous = findMembership(gym.getId(), membershipId);
        if (previous.getStatus() == MembershipStatus.CANCELLED) {
            throw new BadRequestException("Cannot renew a cancelled membership");
        }

        MembershipPlan plan = findPlan(gym.getId(), request.planId());
        if (!plan.isActive()) {
            throw new BadRequestException("Selected plan is deactivated");
        }

        BigDecimal amount = request.amount() == null ? plan.getPrice() : request.amount();
        LocalDate startDate = request.startDate();

        Membership renewed = new Membership();
        renewed.setGym(gym);
        renewed.setMember(previous.getMember());
        renewed.setPlan(plan);
        renewed.setStartDate(startDate);
        renewed.setExpiryDate(calculateExpiry(startDate, plan));
        renewed.setAmount(amount);
        renewed.setStatus(snapshotStatus(startDate));
        renewed.setRenewalOf(previous);
        renewed = membershipRepository.save(renewed);

        previous.setRenewedToId(renewed.getId());
        membershipRepository.save(previous);

        Payment payment = null;
        if (StringUtils.hasText(request.paymentMethod())) {
            payment = recordPayment(gym, previous.getMember(), renewed, amount,
                    PaymentMethod.valueOf(request.paymentMethod()),
                    request.transactionReference(),
                    request.notes() == null ? "Renewal - " + plan.getName() : request.notes());
        }

        User user = currentUserService.user();
        activityLogService.log(gym, user, ActivityType.MEMBERSHIP_RENEWED,
                user.getName() + " renewed " + previous.getMember().getFullName() + "'s membership"
                        + (payment != null ? " and recorded ₹" + amount : ""),
                "Membership", renewed.getId());

        notificationService.create(gym, NotificationType.MEMBERSHIP_RENEWED,
                "Membership renewed",
                previous.getMember().getFullName() + "'s membership was renewed for "
                        + plan.getName() + " (valid until " + renewed.getExpiryDate() + ").");

        return toResponse(renewed);
    }

    @Transactional
    public void cancel(Long membershipId) {
        Gym gym = currentUserService.gym();
        Membership membership = findMembership(gym.getId(), membershipId);
        membership.setStatus(MembershipStatus.CANCELLED);
        membershipRepository.save(membership);

        User user = currentUserService.user();
        activityLogService.log(gym, user, ActivityType.MEMBERSHIP_CANCELLED,
                user.getName() + " cancelled " + membership.getMember().getFullName() + "'s membership",
                "Membership", membership.getId());
    }

    @Transactional(readOnly = true)
    public List<Membership> findByGymAndExpiryBetween(Long gymId, LocalDate from, LocalDate to) {
        return membershipRepository.findByGymIdAndExpiryDateBetweenOrderByExpiryDateAsc(gymId, from, to);
    }

    // ------------------------------------------------------------------

    private Payment recordPayment(Gym gym, Member member, Membership membership, BigDecimal amount,
                                  PaymentMethod method, String reference, String notes) {
        Payment payment = new Payment();
        payment.setGym(gym);
        payment.setMember(member);
        payment.setMembership(membership);
        payment.setAmount(amount);
        payment.setPaymentDate(LocalDate.now());
        payment.setPaymentMethod(method);
        payment.setTransactionReference(reference);
        payment.setNotes(notes);
        payment.setReceivedBy(currentUserService.user());
        paymentRepository.save(payment);

        return payment;
    }

    private LocalDate calculateExpiry(LocalDate startDate, MembershipPlan plan) {
        return switch (plan.getDurationUnit()) {
            case DAY -> startDate.plusDays(plan.getDuration());
            case WEEK -> startDate.plusWeeks(plan.getDuration());
            case MONTH -> startDate.plusMonths(plan.getDuration());
            case YEAR -> startDate.plusYears(plan.getDuration());
        };
    }

    private MembershipStatus snapshotStatus(LocalDate startDate) {
        return MembershipStatus.ACTIVE;
    }

    private Specification<Membership> buildSpec(Long gymId, String search, String status, Long planId) {
        return (root, query, cb) -> {
            List<Predicate> predicates = new ArrayList<>();
            predicates.add(cb.equal(root.get("gym").get("id"), gymId));

            if (StringUtils.hasText(search)) {
                Join<Object, Object> member = root.join("member", JoinType.INNER);
                String term = "%" + search.trim().toLowerCase() + "%";
                predicates.add(cb.or(
                        cb.like(cb.lower(member.get("firstName")), term),
                        cb.like(cb.lower(member.get("lastName")), term),
                        cb.like(member.get("phone"), term),
                        cb.like(member.get("memberCode"), term)));
            }

            if (StringUtils.hasText(status)) {
                String statusNormalized = status.toUpperCase();
                LocalDate today = LocalDate.now();
                if ("ACTIVE".equals(statusNormalized)) {
                    predicates.add(cb.greaterThanOrEqualTo(root.get("expiryDate"), today));
                } else if ("EXPIRING_SOON".equals(statusNormalized)) {
                    predicates.add(cb.and(
                            cb.greaterThanOrEqualTo(root.get("expiryDate"), today),
                            cb.lessThanOrEqualTo(root.get("expiryDate"),
                                    today.plusDays(MembershipStatusHelper.EXPIRING_SOON_DAYS))));
                } else if ("EXPIRED".equals(statusNormalized)) {
                    predicates.add(cb.lessThan(root.get("expiryDate"), today));
                } else if ("CANCELLED".equals(statusNormalized)) {
                    predicates.add(cb.equal(root.get("status"), MembershipStatus.CANCELLED));
                }
            }

            if (planId != null) {
                predicates.add(cb.equal(root.get("plan").get("id"), planId));
            }

            return cb.and(predicates.toArray(new Predicate[0]));
        };
    }

    private MembershipResponse toResponse(Membership m) {
        LocalDate today = LocalDate.now();
        return new MembershipResponse(
                m.getId(),
                m.getMember().getId(),
                m.getMember().getMemberCode(),
                m.getMember().getFullName(),
                m.getMember().getPhone(),
                m.getPlan().getId(),
                m.getPlan().getName(),
                m.getStartDate(),
                m.getExpiryDate(),
                m.getAmount(),
                MembershipStatusHelper.computeStatus(m, today).name(),
                MembershipStatusHelper.daysRemaining(m.getExpiryDate(), today),
                m.getRenewedToId());
    }

    private Membership findMembership(Long gymId, Long id) {
        return membershipRepository.findByGymIdAndId(gymId, id)
                .orElseThrow(() -> new ResourceNotFoundException("Membership", id));
    }

    private Member findMember(Long gymId, Long memberId) {
        return memberRepository.findByGymIdAndId(gymId, memberId)
                .orElseThrow(() -> new ResourceNotFoundException("Member", memberId));
    }

    private MembershipPlan findPlan(Long gymId, Long planId) {
        return planRepository.findByGymIdAndId(gymId, planId)
                .orElseThrow(() -> new ResourceNotFoundException("Membership plan", planId));
    }
}