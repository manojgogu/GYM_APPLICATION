package com.gymmanagement.dto.member;

import com.gymmanagement.entity.enums.MemberStatus;

import java.math.BigDecimal;
import java.time.LocalDate;

public record MemberSummaryResponse(
        Long id,
        String memberCode,
        String fullName,
        String phone,
        String email,
        LocalDate joiningDate,
        MemberStatus status,
        Long membershipId,
        String planName,
        LocalDate membershipStartDate,
        LocalDate membershipExpiryDate,
        String membershipStatus,
        BigDecimal lastPaymentAmount
) {}