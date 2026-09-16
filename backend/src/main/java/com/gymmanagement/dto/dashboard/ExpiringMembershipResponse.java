package com.gymmanagement.dto.dashboard;

import java.math.BigDecimal;
import java.time.LocalDate;

public record ExpiringMembershipResponse(
        Long membershipId,
        Long memberId,
        String memberCode,
        String memberName,
        String memberPhone,
        String planName,
        LocalDate expiryDate,
        long daysRemaining
) {}