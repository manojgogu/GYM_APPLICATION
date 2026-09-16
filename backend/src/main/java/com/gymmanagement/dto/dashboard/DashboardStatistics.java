package com.gymmanagement.dto.dashboard;

import java.math.BigDecimal;

public record DashboardStatistics(
        long totalMembers,
        long activeMembers,
        long inactiveMembers,
        long expiredMembers,
        long expiringSoon,
        long newMembersThisMonth,
        long activeMemberships,
        BigDecimal totalRevenue,
        BigDecimal currentMonthRevenue,
        BigDecimal currentWeekRevenue,
        BigDecimal todayRevenue
) {}