package com.gymmanagement.dto.plan;

import com.gymmanagement.entity.enums.DurationUnit;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.math.BigDecimal;
import java.util.List;

public record PlanRequest(
        @NotBlank(message = "Plan name is required")
        @Size(max = 100, message = "Plan name must be at most 100 characters")
        String name,

        @NotNull(message = "Duration is required")
        @Min(value = 1, message = "Duration must be at least 1")
        Integer duration,

        @NotNull(message = "Duration unit is required")
        DurationUnit durationUnit,

        @NotNull(message = "Price is required")
        @DecimalMin(value = "0.01", message = "Price must be greater than 0")
        BigDecimal price,

        @Size(max = 1000, message = "Description must be at most 1000 characters")
        String description,

        @Size(max = 20, message = "Plan can have at most 20 features")
        List<@Size(max = 200, message = "Each feature must be at most 200 characters") String> features,

        Boolean active
) {}