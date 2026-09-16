package com.gymmanagement.dto.report;

import java.math.BigDecimal;

public record PaymentMethodStat(
        String paymentMethod,
        long count,
        BigDecimal amount
) {}