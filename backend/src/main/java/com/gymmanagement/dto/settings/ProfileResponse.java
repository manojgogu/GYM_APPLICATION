package com.gymmanagement.dto.settings;

import com.gymmanagement.entity.enums.Role;

public record ProfileResponse(
        Long id,
        String name,
        String email,
        String phone,
        Role role
) {}