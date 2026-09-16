package com.gymmanagement.service;

import com.gymmanagement.dto.payment.PaymentRequest;
import com.gymmanagement.dto.payment.PaymentResponse;
import com.gymmanagement.dto.payment.PaymentSummaryResponse;
import com.gymmanagement.entity.Gym;
import com.gymmanagement.entity.Member;
import com.gymmanagement.entity.Membership;
import com.gymmanagement.entity.Notification;
import com.gymmanagement.entity.Payment;
import com.gymmanagement.entity.User;
import com.gymmanagement.entity.enums.ActivityType;
import com.gymmanagement.entity.enums.NotificationType;
import com.gymmanagement.exception.BadRequestException;
import com.gymmanagement.exception.ResourceNotFoundException;
import com.gymmanagement.repository.MemberRepository;
import com.gymmanagement.repository.MembershipRepository;
import com.gymmanagement.repository.PaymentRepository;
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
import java.time.DayOfWeek;
import java.time.LocalDate;
import java.time.temporal.TemporalAdjusters;
import java.util.ArrayList;
import java.util.List;

@Service
@RequiredArgsConstructor
public class PaymentService {

    private final PaymentRepository paymentRepository;
    private final MemberRepository memberRepository;
    private final MembershipRepository membershipRepository;
    private final CurrentUserService currentUserService;
    private final ActivityLogService activityLogService;
    private final NotificationService notificationService;

    @Transactional
    public PaymentResponse create(PaymentRequest request) {
        Gym gym = currentUserService.gym();
        Member member = memberRepository.findByGymIdAndId(gym.getId(), request.memberId())
                .orElseThrow(() -> new ResourceNotFoundException("Member", request.memberId()));

        Membership membership = null;
        if (request.membershipId() != null) {
            membership = membershipRepository.findByGymIdAndId(gym.getId(), request.membershipId())
                    .orElseThrow(() -> new ResourceNotFoundException("Membership", request.membershipId()));
            if (!membership.getMember().getId().equals(member.getId())) {
                throw new BadRequestException("Membership does not belong to the selected member");
            }
        }

        Payment payment = new Payment();
        payment.setGym(gym);
        payment.setMember(member);
        payment.setMembership(membership);
        payment.setAmount(request.amount());
        payment.setPaymentDate(request.paymentDate());
        payment.setPaymentMethod(request.paymentMethod());
        payment.setTransactionReference(request.transactionReference());
        payment.setNotes(request.notes());
        payment.setReceivedBy(currentUserService.user());
        payment = paymentRepository.save(payment);

        String paymentCode = "PMT" + String.format("%06d", payment.getId());
        payment.setTransactionReference(
                StringUtils.hasText(payment.getTransactionReference()) ? payment.getTransactionReference() : paymentCode);
        payment = paymentRepository.save(payment);

        User user = currentUserService.user();
        activityLogService.log(gym, user, ActivityType.PAYMENT_RECORDED,
                user.getName() + " recorded ₹" + payment.getAmount() + " payment for "
                        + member.getFullName() + " (" + payment.getPaymentMethod() + ")",
                "Payment", payment.getId());

        notificationService.create(gym, NotificationType.PAYMENT_RECORDED,
                "Payment recorded",
                "Payment of ₹" + payment.getAmount() + " received from " + member.getFullName() + ".");

        return toResponse(payment);
    }

    @Transactional(readOnly = true)
    public PagedResponse<PaymentResponse> list(String search, String paymentMethod, LocalDate from, LocalDate to,
                                               String sortBy, String sortDir, int page, int size) {
        Long gymId = currentUserService.gymId();
        Specification<Payment> spec = buildSpec(gymId, search, paymentMethod, from, to);
        Sort sort = Sort.by(Sort.Direction.fromString("desc".equalsIgnoreCase(sortDir) ? "DESC" : "ASC"),
                "paymentDate".equals(sortBy) ? "paymentDate" : "id");
        Pageable pageable = PageRequest.of(Math.max(page, 0), Math.min(size, 100), sort);

        Page<Payment> result = paymentRepository.findAll(spec, pageable);
        List<PaymentResponse> content = result.getContent().stream().map(this::toResponse).toList();
        return PagedResponse.of(content, pageable.getPageNumber(), pageable.getPageSize(), result.getTotalElements());
    }

    @Transactional(readOnly = true)
    public PaymentResponse getById(Long id) {
        Payment payment = paymentRepository.findByGymIdAndId(currentUserService.gymId(), id)
                .orElseThrow(() -> new ResourceNotFoundException("Payment", id));
        return toResponse(payment);
    }

    @Transactional(readOnly = true)
    public PaymentSummaryResponse summary() {
        Long gymId = currentUserService.gymId();
        LocalDate today = LocalDate.now();
        LocalDate weekStart = today.with(TemporalAdjusters.previousOrSame(DayOfWeek.MONDAY));
        LocalDate monthStart = today.withDayOfMonth(1);

        return new PaymentSummaryResponse(
                paymentRepository.sumAmountBetween(gymId, today, today),
                paymentRepository.sumAmountBetween(gymId, weekStart, today),
                paymentRepository.sumAmountBetween(gymId, monthStart, today),
                paymentRepository.sumAmountBetween(gymId, LocalDate.of(1970, 1, 1), today),
                paymentRepository.countByGymIdAndPaymentDateBetween(gymId, today, today),
                paymentRepository.countByGymIdAndPaymentDateBetween(gymId, weekStart, today),
                paymentRepository.countByGymIdAndPaymentDateBetween(gymId, monthStart, today),
                paymentRepository.countByGymIdAndPaymentDateBetween(gymId, LocalDate.of(1970, 1, 1), today));
    }

    private Specification<Payment> buildSpec(Long gymId, String search, String paymentMethod,
                                             LocalDate from, LocalDate to) {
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

            if (StringUtils.hasText(paymentMethod)) {
                try {
                    predicates.add(cb.equal(root.get("paymentMethod"),
                            com.gymmanagement.entity.enums.PaymentMethod.valueOf(paymentMethod.toUpperCase())));
                } catch (IllegalArgumentException ignored) {
                    // invalid method filter ignored
                }
            }

            if (from != null) {
                predicates.add(cb.greaterThanOrEqualTo(root.get("paymentDate"), from));
            }
            if (to != null) {
                predicates.add(cb.lessThanOrEqualTo(root.get("paymentDate"), to));
            }

            return cb.and(predicates.toArray(new Predicate[0]));
        };
    }

    private PaymentResponse toResponse(Payment p) {
        return new PaymentResponse(
                p.getId(),
                "PMT" + String.format("%06d", p.getId()),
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
                p.getCreatedAt());
    }
}