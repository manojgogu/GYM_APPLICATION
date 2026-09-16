package com.gymmanagement.dto.payment;

import java.math.BigDecimal;

public record PaymentSummaryResponse(
        BigDecimal todayAmount,
        BigDecimal weekAmount,
        BigDecimal monthAmount,
        BigDecimal totalRevenue,
        long todayCount,
        long weekCount,
        long monthCount,
        long totalCount
) {}