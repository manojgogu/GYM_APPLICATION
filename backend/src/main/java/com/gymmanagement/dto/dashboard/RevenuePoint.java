package com.gymmanagement.dto.dashboard;

import java.math.BigDecimal;

public record RevenuePoint(
        String period,
        BigDecimal revenue
) {}