package com.gymmanagement.dto.settings;

public record AppSettingsResponse(
        String currency,
        String dateFormat,
        boolean expiringSoonNotification,
        boolean expiredNotification,
        boolean paymentNotification
) {}