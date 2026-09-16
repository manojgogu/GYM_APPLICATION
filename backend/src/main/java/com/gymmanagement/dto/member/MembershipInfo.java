package com.gymmanagement.dto.member;

import com.gymmanagement.entity.enums.Gender;
import com.gymmanagement.entity.enums.MemberStatus;

import java.math.BigDecimal;
import java.time.LocalDate;

public record MembershipInfo(
        Long membershipId,
        String planName,
        LocalDate startDate,
        LocalDate expiryDate,
        String status,
        long daysRemaining,
        BigDecimal amount
) {}