package com.gymmanagement.dto.report;

import java.math.BigDecimal;

public record PlanStatResponse(
        Long planId,
        String planName,
        long activeMemberships,
        long totalMemberships,
        BigDecimal revenue
) {}