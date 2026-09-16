package com.gymmanagement.dto.membership;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.PastOrPresent;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

import java.math.BigDecimal;
import java.time.LocalDate;

public record MembershipRenewRequest(
        @NotNull(message = "Plan is required")
        Long planId,

        @NotNull(message = "Start date is required")
        @PastOrPresent(message = "Start date cannot be in the future")
        LocalDate startDate,

        @DecimalMin(value = "0.01", message = "Amount must be greater than 0")
        BigDecimal amount,

        @Pattern(regexp = "CASH|UPI|CARD|BANK_TRANSFER", message = "Invalid payment method")
        String paymentMethod,

        @Size(max = 100, message = "Transaction reference must be at most 100 characters")
        String transactionReference,

        @Size(max = 1000, message = "Notes must be at most 1000 characters")
        String notes
) {}