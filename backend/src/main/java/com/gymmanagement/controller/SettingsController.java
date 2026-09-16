package com.gymmanagement.controller;

import com.gymmanagement.dto.settings.AppSettingsRequest;
import com.gymmanagement.dto.settings.AppSettingsResponse;
import com.gymmanagement.dto.settings.GymSettingsRequest;
import com.gymmanagement.dto.settings.GymSettingsResponse;
import com.gymmanagement.dto.settings.ProfileRequest;
import com.gymmanagement.dto.settings.ProfileResponse;
import com.gymmanagement.dto.settings.SettingsResponse;
import com.gymmanagement.service.SettingsService;
import com.gymmanagement.util.ApiResponse;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/settings")
@RequiredArgsConstructor
public class SettingsController {

    private final SettingsService settingsService;

    @GetMapping
    public ResponseEntity<ApiResponse<SettingsResponse>> getSettings() {
        return ResponseEntity.ok(ApiResponse.ok(settingsService.getSettings()));
    }

    @PutMapping("/gym")
    public ResponseEntity<ApiResponse<GymSettingsResponse>> updateGym(@Valid @RequestBody GymSettingsRequest request) {
        return ResponseEntity.ok(ApiResponse.ok(settingsService.updateGym(request), "Gym settings updated"));
    }

    @PutMapping("/profile")
    public ResponseEntity<ApiResponse<ProfileResponse>> updateProfile(@Valid @RequestBody ProfileRequest request) {
        return ResponseEntity.ok(ApiResponse.ok(settingsService.updateProfile(request), "Profile updated"));
    }

    @PutMapping("/app")
    public ResponseEntity<ApiResponse<AppSettingsResponse>> updateAppSettings(
            @Valid @RequestBody AppSettingsRequest request) {
        return ResponseEntity.ok(ApiResponse.ok(settingsService.updateAppSettings(request), "Application settings updated"));
    }
}