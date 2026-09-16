package com.gymmanagement.service;

import com.gymmanagement.dto.plan.PlanRequest;
import com.gymmanagement.dto.plan.PlanResponse;
import com.gymmanagement.entity.Gym;
import com.gymmanagement.entity.MembershipPlan;
import com.gymmanagement.entity.User;
import com.gymmanagement.entity.enums.ActivityType;
import com.gymmanagement.exception.BadRequestException;
import com.gymmanagement.exception.ResourceNotFoundException;
import com.gymmanagement.repository.MembershipPlanRepository;
import com.gymmanagement.repository.MembershipRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

import java.util.List;

@Service
@RequiredArgsConstructor
public class MembershipPlanService {

    private final MembershipPlanRepository planRepository;
    private final MembershipRepository membershipRepository;
    private final CurrentUserService currentUserService;
    private final ActivityLogService activityLogService;

    @Transactional(readOnly = true)
    public List<PlanResponse> list(boolean activeOnly) {
        Long gymId = currentUserService.gymId();
        List<MembershipPlan> plans = activeOnly
                ? planRepository.findByGymIdAndActiveTrueOrderByIdAsc(gymId)
                : planRepository.findByGymIdOrderByIdAsc(gymId);
        return plans.stream().map(this::toResponse).toList();
    }

    @Transactional(readOnly = true)
    public PlanResponse getById(Long id) {
        return toResponse(findByGymAndId(currentUserService.gymId(), id));
    }

    @Transactional
    public PlanResponse create(PlanRequest request) {
        Gym gym = currentUserService.gym();
        validateDuplicateName(gym.getId(), null, request.name());

        MembershipPlan plan = new MembershipPlan();
        plan.setGym(gym);
        applyRequest(plan, request);
        plan.setActive(request.active() == null || request.active());
        plan = planRepository.save(plan);

        User user = currentUserService.user();
        activityLogService.log(gym, user, ActivityType.PLAN_CREATED,
                user.getName() + " created plan " + plan.getName(),
                "MembershipPlan", plan.getId());

        return toResponse(plan);
    }

    @Transactional
    public PlanResponse update(Long id, PlanRequest request) {
        Gym gym = currentUserService.gym();
        MembershipPlan plan = findByGymAndId(gym.getId(), id);
        validateDuplicateName(gym.getId(), id, request.name());

        applyRequest(plan, request);
        if (request.active() != null) {
            plan.setActive(request.active());
        }
        planRepository.save(plan);

        User user = currentUserService.user();
        activityLogService.log(gym, user, ActivityType.PLAN_UPDATED,
                user.getName() + " updated plan " + plan.getName(),
                "MembershipPlan", plan.getId());

        return toResponse(plan);
    }

    @Transactional
    public void setActive(Long id, boolean active) {
        Gym gym = currentUserService.gym();
        MembershipPlan plan = findByGymAndId(gym.getId(), id);
        plan.setActive(active);
        planRepository.save(plan);

        User user = currentUserService.user();
        activityLogService.log(gym, user,
                active ? ActivityType.PLAN_CREATED : ActivityType.PLAN_DEACTIVATED,
                user.getName() + (active ? " activated" : " deactivated") + " plan " + plan.getName(),
                "MembershipPlan", plan.getId());
    }

    @Transactional
    public void delete(Long id) {
        Gym gym = currentUserService.gym();
        MembershipPlan plan = findByGymAndId(gym.getId(), id);

        boolean inUse = !membershipRepository.findByGymIdAndPlanId(gym.getId(), id).isEmpty();
        if (inUse) {
            throw new BadRequestException(
                    "Cannot delete this plan because memberships reference it. Deactivate the plan instead.");
        }

        planRepository.delete(plan);
    }

    public String durationLabel(MembershipPlan plan) {
        String unit = plan.getDurationUnit().name().toLowerCase();
        String label = plan.getDuration() == 1 ? unit : unit + "s";
        return plan.getDuration() + " " + label;
    }

    private void validateDuplicateName(Long gymId, Long selfId, String name) {
        if (!planRepository.existsByGymIdAndNameIgnoreCase(gymId, name.trim())) {
            return;
        }
        planRepository.findByGymIdOrderByIdAsc(gymId).stream()
                .filter(p -> p.getName().equalsIgnoreCase(name.trim()))
                .filter(p -> !p.getId().equals(selfId))
                .findFirst()
                .ifPresent(p -> {
                    throw new BadRequestException("A plan with this name already exists");
                });
    }

    private void applyRequest(MembershipPlan plan, PlanRequest request) {
        plan.setName(request.name().trim());
        plan.setDuration(request.duration());
        plan.setDurationUnit(request.durationUnit());
        plan.setPrice(request.price());
        plan.setDescription(request.description());
        plan.setFeatures(request.features() == null ? List.of() : List.copyOf(request.features()));
    }

    private MembershipPlan findByGymAndId(Long gymId, Long id) {
        return planRepository.findByGymIdAndId(gymId, id)
                .orElseThrow(() -> new ResourceNotFoundException("Membership plan", id));
    }

    private long memberCount(MembershipPlan plan) {
        return membershipRepository.findByGymIdAndPlanId(plan.getGym().getId(), plan.getId()).size();
    }

    private PlanResponse toResponse(MembershipPlan plan) {
        return new PlanResponse(
                plan.getId(),
                plan.getName(),
                plan.getDuration(),
                plan.getDurationUnit(),
                durationLabel(plan),
                plan.getPrice(),
                plan.getDescription(),
                // Materialize the lazy element collection while the read transaction is open.
                // Returning Hibernate's PersistentBag causes JSON serialization to fail after
                // the persistence context closes (open-in-view is deliberately disabled).
                List.copyOf(plan.getFeatures()),
                plan.isActive(),
                memberCount(plan));
    }
}
