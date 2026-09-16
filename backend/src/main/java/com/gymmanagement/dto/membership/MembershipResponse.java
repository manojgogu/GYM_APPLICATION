package com.gymmanagement.dto.membership;

import java.math.BigDecimal;
import java.time.LocalDate;

public record MembershipResponse(
        Long id,
        Long memberId,
        String memberCode,
        String memberName,
        String memberPhone,
        Long planId,
        String planName,
        LocalDate startDate,
        LocalDate expiryDate,
        BigDecimal amount,
        String status,
        long daysRemaining,
        Long renewedToId
) {}