package com.gymmanagement.dto.report;

import java.util.List;

public record ReportResponse(
        ReportSummary summary,
        List<com.gymmanagement.dto.dashboard.RevenuePoint> monthlyRevenue,
        List<com.gymmanagement.dto.report.PlanStatResponse> planStats,
        List<com.gymmanagement.dto.report.PaymentMethodStat> paymentMethodStats
) {}