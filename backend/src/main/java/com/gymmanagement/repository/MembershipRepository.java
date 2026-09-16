package com.gymmanagement.repository;

import com.gymmanagement.entity.Membership;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;

import java.time.LocalDate;
import java.util.Collection;
import java.util.List;
import java.util.Optional;

public interface MembershipRepository extends JpaRepository<Membership, Long>, JpaSpecificationExecutor<Membership> {

    Optional<Membership> findByGymIdAndId(Long gymId, Long id);

    List<Membership> findByGymIdAndMemberIdOrderByStartDateDesc(Long gymId, Long memberId);

    List<Membership> findByGymIdAndMemberIdInOrderByStartDateDescIdDesc(Long gymId, Collection<Long> memberIds);

    List<Membership> findByGymIdAndPlanId(Long gymId, Long planId);

    List<Membership> findByGymIdAndExpiryDateGreaterThanEqualOrderByExpiryDateAsc(Long gymId, LocalDate date);

    long countByGymIdAndStatus(Long gymId, com.gymmanagement.entity.enums.MembershipStatus status);

    long countByGymIdAndExpiryDateBefore(Long gymId, LocalDate date);

    long countByGymIdAndExpiryDateBetween(Long gymId, LocalDate from, LocalDate to);

    long countByGymIdAndExpiryDateGreaterThanEqual(Long gymId, LocalDate date);

    List<Membership> findByGymIdAndExpiryDateBetweenOrderByExpiryDateAsc(Long gymId, LocalDate from, LocalDate to);

    List<Membership> findByGymIdOrderByExpiryDateDescIdDesc(Long gymId);

    List<Membership> findByGymIdAndStartDateBetweenOrderByStartDateDesc(Long gymId, LocalDate from, LocalDate to);
}