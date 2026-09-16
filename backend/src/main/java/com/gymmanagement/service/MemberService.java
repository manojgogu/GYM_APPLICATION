package com.gymmanagement.service;

import com.gymmanagement.dto.member.MemberRequest;
import com.gymmanagement.dto.member.MemberResponse;
import com.gymmanagement.dto.member.MemberSummaryResponse;
import com.gymmanagement.dto.member.MembershipInfo;
import com.gymmanagement.entity.Gym;
import com.gymmanagement.entity.Member;
import com.gymmanagement.entity.Membership;
import com.gymmanagement.entity.Payment;
import com.gymmanagement.entity.User;
import com.gymmanagement.entity.enums.ActivityType;
import com.gymmanagement.entity.enums.MemberStatus;
import com.gymmanagement.exception.BadRequestException;
import com.gymmanagement.exception.ResourceNotFoundException;
import com.gymmanagement.repository.MemberRepository;
import com.gymmanagement.repository.MembershipRepository;
import com.gymmanagement.repository.PaymentRepository;
import com.gymmanagement.util.MembershipStatusHelper;
import com.gymmanagement.util.PagedResponse;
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

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class MemberService {

    private final MemberRepository memberRepository;
    private final MembershipRepository membershipRepository;
    private final PaymentRepository paymentRepository;
    private final CurrentUserService currentUserService;
    private final ActivityLogService activityLogService;

    @Transactional(readOnly = true)
    public PagedResponse<MemberSummaryResponse> list(String search, String status, Long planId,
                                                     String sortBy, String sortDir, int page, int size) {
        Gym gym = currentUserService.gym();
        Specification<Member> spec = buildSpec(gym.getId(), search, status, planId);
        Sort sort = Sort.by(Sort.Direction.fromString("desc".equalsIgnoreCase(sortDir) ? "DESC" : "ASC"),
                safeSortField(sortBy));
        Pageable pageable = PageRequest.of(Math.max(page, 0), Math.min(size, 100), sort);

        Page<Member> result = memberRepository.findAll(spec, pageable);
        List<MemberSummaryResponse> content = withMembershipContext(gym, result.getContent());

        return PagedResponse.of(content, pageable.getPageNumber(), pageable.getPageSize(), result.getTotalElements());
    }

    @Transactional(readOnly = true)
    public MemberResponse getById(Long id) {
        Gym gym = currentUserService.gym();
        Member member = findByGymAndId(gym.getId(), id);

        List<MembershipInfo> memberships = membershipRepository
                .findByGymIdAndMemberIdOrderByStartDateDesc(gym.getId(), id)
                .stream()
                .map(m -> new MembershipInfo(
                        m.getId(),
                        m.getPlan().getName(),
                        m.getStartDate(),
                        m.getExpiryDate(),
                        MembershipStatusHelper.computeStatus(m, LocalDate.now()).name(),
                        MembershipStatusHelper.daysRemaining(m.getExpiryDate(), LocalDate.now()),
                        m.getAmount()))
                .toList();

        long totalSpent = paymentRepository.sumByMember(gym.getId(), id).longValue();

        return toResponse(member, memberships, totalSpent);
    }

    @Transactional
    public MemberResponse create(MemberRequest request) {
        Gym gym = currentUserService.gym();
        validateUniqueness(gym.getId(), null, request);

        Member member = new Member();
        applyRequest(member, request);
        member.setGym(gym);
        member.setStatus(request.status() == null ? MemberStatus.ACTIVE : request.status());
        member.setMemberCode("TMP" + System.nanoTime());
        member = memberRepository.save(member);

        String memberCode = "GM" + String.format("%05d", member.getId());
        member.setMemberCode(memberCode);
        member = memberRepository.save(member);

        User user = currentUserService.user();
        activityLogService.log(gym, user, ActivityType.MEMBER_CREATED,
                user.getName() + " added member " + member.getFullName(),
                "Member", member.getId());

        return getById(member.getId());
    }

    @Transactional
    public MemberResponse update(Long id, MemberRequest request) {
        Gym gym = currentUserService.gym();
        Member member = findByGymAndId(gym.getId(), id);
        validateUniqueness(gym.getId(), id, request);

        applyRequest(member, request);
        if (request.status() != null) {
            member.setStatus(request.status());
        }
        memberRepository.save(member);

        User user = currentUserService.user();
        activityLogService.log(gym, user, ActivityType.MEMBER_UPDATED,
                user.getName() + " updated member " + member.getFullName(),
                "Member", member.getId());

        return getById(id);
    }

    @Transactional
    public void setStatus(Long id, boolean active) {
        Gym gym = currentUserService.gym();
        Member member = findByGymAndId(gym.getId(), id);
        member.setStatus(active ? MemberStatus.ACTIVE : MemberStatus.INACTIVE);
        memberRepository.save(member);

        User user = currentUserService.user();
        ActivityType type = active ? ActivityType.MEMBER_REACTIVATED : ActivityType.MEMBER_DEACTIVATED;
        String action = active ? "reactivated" : "deactivated";
        activityLogService.log(gym, user, type,
                user.getName() + " " + action + " member " + member.getFullName(),
                "Member", member.getId());
    }

    @Transactional
    public void delete(Long id) {
        Gym gym = currentUserService.gym();
        Member member = findByGymAndId(gym.getId(), id);

        long membershipCount = membershipRepository.findByGymIdAndMemberIdOrderByStartDateDesc(gym.getId(), id).size();
        if (membershipCount > 0) {
            throw new BadRequestException(
                    "Cannot delete this member because they have membership history. Deactivate the member instead.");
        }

        memberRepository.delete(member);
    }

    // ------------------------------------------------------------------
    // Private helpers
    // ------------------------------------------------------------------

    private Specification<Member> buildSpec(Long gymId, String search, String status, Long planId) {
        return (root, query, cb) -> {
            List<Predicate> predicates = new ArrayList<>();
            predicates.add(cb.equal(root.get("gym").get("id"), gymId));

            if (StringUtils.hasText(search)) {
                String term = "%" + search.trim().toLowerCase() + "%";
                predicates.add(cb.or(
                        cb.like(cb.lower(root.get("firstName")), term),
                        cb.like(cb.lower(root.get("lastName")), term),
                        cb.like(root.get("memberCode"), term),
                        cb.like(root.get("phone"), term),
                        cb.like(cb.lower(root.get("email")), term)));
            }

            if (StringUtils.hasText(status)) {
                try {
                    predicates.add(cb.equal(root.get("status"), MemberStatus.valueOf(status.toUpperCase())));
                } catch (IllegalArgumentException ignored) {
                    // invalid status filter ignored
                }
            }

            if (planId != null) {
                query.distinct(true);
                predicates.add(cb.equal(root.join("memberships").get("plan").get("id"), planId));
            }

            return cb.and(predicates.toArray(new Predicate[0]));
        };
    }

    private String safeSortField(String sortBy) {
        if ("name".equals(sortBy)) {
            return "firstName";
        }
        if ("joiningDate".equals(sortBy)) {
            return "joiningDate";
        }
        return "id";
    }

    private List<MemberSummaryResponse> withMembershipContext(Gym gym, List<Member> members) {
        List<Long> ids = members.stream().map(Member::getId).toList();
        LocalDate today = LocalDate.now();

        Map<Long, Membership> latestMembership = new HashMap<>();
        if (!ids.isEmpty()) {
            for (Membership m : membershipRepository
                    .findByGymIdAndMemberIdInOrderByStartDateDescIdDesc(gym.getId(), ids)) {
                latestMembership.putIfAbsent(m.getMember().getId(), m);
            }
        }

        Map<Long, Payment> lastPayment = new HashMap<>();
        if (!ids.isEmpty()) {
            for (Payment p : paymentRepository
                    .findByGymIdAndMemberIdInOrderByPaymentDateDescIdDesc(gym.getId(), ids)) {
                lastPayment.putIfAbsent(p.getMember().getId(), p);
            }
        }

        return members.stream().map(member -> {
            Membership m = latestMembership.get(member.getId());
            Payment p = lastPayment.get(member.getId());
            return new MemberSummaryResponse(
                    member.getId(),
                    member.getMemberCode(),
                    member.getFullName(),
                    member.getPhone(),
                    member.getEmail(),
                    member.getJoiningDate(),
                    member.getStatus(),
                    m == null ? null : m.getId(),
                    m == null ? null : m.getPlan().getName(),
                    m == null ? null : m.getStartDate(),
                    m == null ? null : m.getExpiryDate(),
                    m == null ? null : MembershipStatusHelper.computeStatus(m, today).name(),
                    p == null ? null : p.getAmount());
        }).toList();
    }

    private void validateUniqueness(Long gymId, Long selfId, MemberRequest request) {
        if (StringUtils.hasText(request.phone())) {
            memberRepository.findByGymIdAndPhone(gymId, request.phone().trim())
                    .filter(existing -> !existing.getId().equals(selfId))
                    .ifPresent(existing -> {
                        throw new BadRequestException("A member with this phone number already exists");
                    });
        }
        if (StringUtils.hasText(request.email())) {
            memberRepository.findByGymIdAndEmailIgnoreCase(gymId, request.email().trim())
                    .filter(existing -> !existing.getId().equals(selfId))
                    .ifPresent(existing -> {
                        throw new BadRequestException("A member with this email already exists");
                    });
        }
    }

    private void applyRequest(Member member, MemberRequest request) {
        member.setFirstName(request.firstName().trim());
        member.setLastName(request.lastName().trim());
        member.setEmail(StringUtils.hasText(request.email()) ? request.email().trim() : null);
        member.setPhone(request.phone().trim());
        member.setDateOfBirth(request.dateOfBirth());
        member.setGender(request.gender());
        member.setAddress(request.address());
        member.setCity(request.city());
        member.setState(request.state());
        member.setPinCode(request.pinCode());
        member.setPhotoUrl(request.photoUrl());
        member.setEmergencyContactName(request.emergencyContactName());
        member.setEmergencyContactPhone(request.emergencyContactPhone());
        member.setJoiningDate(request.joiningDate());
        member.setNotes(request.notes());
    }

    private Member findByGymAndId(Long gymId, Long id) {
        return memberRepository.findByGymIdAndId(gymId, id)
                .orElseThrow(() -> new ResourceNotFoundException("Member", id));
    }

    private MemberResponse toResponse(Member member, List<MembershipInfo> memberships, long totalSpent) {
        return new MemberResponse(
                member.getId(),
                member.getMemberCode(),
                member.getFirstName(),
                member.getLastName(),
                member.getFullName(),
                member.getEmail(),
                member.getPhone(),
                member.getDateOfBirth(),
                member.getGender(),
                member.getAddress(),
                member.getCity(),
                member.getState(),
                member.getPinCode(),
                member.getPhotoUrl(),
                member.getEmergencyContactName(),
                member.getEmergencyContactPhone(),
                member.getJoiningDate(),
                member.getStatus(),
                member.getNotes(),
                memberships,
                totalSpent);
    }
}