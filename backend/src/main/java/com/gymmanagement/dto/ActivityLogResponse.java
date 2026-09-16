package com.gymmanagement.dto;

import com.gymmanagement.entity.enums.ActivityType;

import java.time.LocalDateTime;

public record ActivityLogResponse(
        Long id,
        String userName,
        ActivityType actionType,
        String description,
        String entityType,
        Long entityId,
        LocalDateTime createdAt
) {}