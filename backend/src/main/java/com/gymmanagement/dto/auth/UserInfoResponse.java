package com.gymmanagement.dto.auth;

import com.gymmanagement.entity.enums.Role;

public record UserInfoResponse(
        Long id,
        String name,
        String email,
        String phone,
        Role role,
        Long gymId,
        String gymName
) {}