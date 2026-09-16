package com.gymmanagement.repository;

import com.gymmanagement.entity.MembershipPlan;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface MembershipPlanRepository extends JpaRepository<MembershipPlan, Long> {

    List<MembershipPlan> findByGymIdOrderByIdAsc(Long gymId);

    List<MembershipPlan> findByGymIdAndActiveTrueOrderByIdAsc(Long gymId);

    Optional<MembershipPlan> findByGymIdAndId(Long gymId, Long id);

    boolean existsByGymIdAndNameIgnoreCase(Long gymId, String name);
}