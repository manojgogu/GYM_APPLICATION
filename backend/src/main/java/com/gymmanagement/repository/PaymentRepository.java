package com.gymmanagement.repository;

import com.gymmanagement.entity.Payment;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.Collection;
import java.util.List;
import java.util.Optional;

public interface PaymentRepository extends JpaRepository<Payment, Long>, JpaSpecificationExecutor<Payment> {

    Optional<Payment> findByGymIdAndId(Long gymId, Long id);

    List<Payment> findTop10ByGymIdOrderByPaymentDateDescIdDesc(Long gymId);

    List<Payment> findByGymIdAndMemberIdInOrderByPaymentDateDescIdDesc(Long gymId, Collection<Long> memberIds);

    List<Payment> findByGymIdAndPaymentDateBetweenOrderByPaymentDateDesc(Long gymId, LocalDate from, LocalDate to);

    @Query("select coalesce(sum(p.amount), 0) from Payment p where p.gym.id = :gymId " +
            "and p.paymentDate between :from and :to")
    BigDecimal sumAmountBetween(@Param("gymId") Long gymId,
                                @Param("from") LocalDate from,
                                @Param("to") LocalDate to);

    @Query("select coalesce(sum(p.amount), 0) from Payment p where p.gym.id = :gymId and p.member.id = :memberId")
    BigDecimal sumByMember(@Param("gymId") Long gymId, @Param("memberId") Long memberId);

    long countByGymIdAndPaymentDateBetween(Long gymId, LocalDate from, LocalDate to);
}