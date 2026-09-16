package com.gymmanagement.dto.settings;

public record GymSettingsResponse(
        Long id,
        String name,
        String phone,
        String email,
        String address,
        String city,
        String state,
        String pinCode,
        String currency,
        String dateFormat
) {}