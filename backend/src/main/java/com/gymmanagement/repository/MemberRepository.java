package com.gymmanagement.repository;

import com.gymmanagement.entity.Member;
import com.gymmanagement.entity.enums.MemberStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;

import java.time.LocalDate;
import java.util.Optional;

public interface MemberRepository extends JpaRepository<Member, Long>, JpaSpecificationExecutor<Member> {

    Optional<Member> findByGymIdAndId(Long gymId, Long id);

    Optional<Member> findByGymIdAndPhone(Long gymId, String phone);

    Optional<Member> findByGymIdAndEmailIgnoreCase(Long gymId, String email);

    long countByGymId(Long gymId);

    long countByGymIdAndStatus(Long gymId, MemberStatus status);

    long countByGymIdAndJoiningDateBetween(Long gymId, LocalDate from, LocalDate to);

    Optional<Member> findTopByGymIdOrderByIdDesc(Long gymId);
}