package com.gymmanagement.dto.settings;

public record SettingsResponse(
        GymSettingsResponse gym,
        ProfileResponse profile,
        AppSettingsResponse app
) {}