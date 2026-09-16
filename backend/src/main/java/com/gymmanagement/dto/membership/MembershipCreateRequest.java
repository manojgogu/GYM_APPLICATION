package com.gymmanagement.dto.membership;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.PastOrPresent;

import java.math.BigDecimal;
import java.time.LocalDate;

public record MembershipCreateRequest(
        @NotNull(message = "Member is required")
        Long memberId,

        @NotNull(message = "Plan is required")
        Long planId,

        @NotNull(message = "Start date is required")
        @PastOrPresent(message = "Start date cannot be in the future")
        LocalDate startDate,

        @DecimalMin(value = "0.01", message = "Amount must be greater than 0")
        BigDecimal amount,

        PaymentOnMembership payment
) {}