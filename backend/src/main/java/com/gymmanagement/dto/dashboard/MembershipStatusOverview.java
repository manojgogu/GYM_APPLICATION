package com.gymmanagement.dto.dashboard;

public record MembershipStatusOverview(
        long active,
        long expiringSoon,
        long expired,
        long cancelled
) {}