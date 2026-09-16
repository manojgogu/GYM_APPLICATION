package com.gymmanagement.dto.report;

import java.math.BigDecimal;

public record ReportSummary(
        long totalMembers,
        long activeMembers,
        long expiredMembers,
        long newMembers,
        BigDecimal monthlyRevenue,
        BigDecimal yearlyRevenue,
        long totalPayments,
        BigDecimal averagePayment
) {}