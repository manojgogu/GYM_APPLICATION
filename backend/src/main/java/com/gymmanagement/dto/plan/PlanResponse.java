package com.gymmanagement.dto.plan;

import com.gymmanagement.entity.enums.DurationUnit;

import java.math.BigDecimal;
import java.util.List;

public record PlanResponse(
        Long id,
        String name,
        int duration,
        DurationUnit durationUnit,
        String durationLabel,
        BigDecimal price,
        String description,
        List<String> features,
        boolean active,
        long memberCount
) {}