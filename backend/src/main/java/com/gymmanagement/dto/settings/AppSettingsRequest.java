package com.gymmanagement.dto.settings;

import jakarta.validation.constraints.NotBlank;

public record AppSettingsRequest(
        @NotBlank(message = "Currency is required")
        String currency,

        @NotBlank(message = "Date format is required")
        String dateFormat,

        boolean expiringSoonNotification,
        boolean expiredNotification,
        boolean paymentNotification
) {}