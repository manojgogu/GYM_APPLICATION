package com.gymmanagement.controller;

import com.gymmanagement.dto.ActivityLogResponse;
import com.gymmanagement.dto.NotificationResponse;
import com.gymmanagement.dto.dashboard.DashboardStatistics;
import com.gymmanagement.dto.dashboard.ExpiringMembershipResponse;
import com.gymmanagement.dto.dashboard.MembershipStatusOverview;
import com.gymmanagement.dto.dashboard.RevenuePoint;
import com.gymmanagement.dto.payment.PaymentResponse;
import com.gymmanagement.service.ActivityLogService;
import com.gymmanagement.service.DashboardService;
import com.gymmanagement.service.CurrentUserService;
import com.gymmanagement.service.NotificationService;
import com.gymmanagement.util.ApiResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/dashboard")
@RequiredArgsConstructor
public class DashboardController {

    private final DashboardService dashboardService;
    private final NotificationService notificationService;
    private final ActivityLogService activityLogService;
    private final CurrentUserService currentUserService;

    @GetMapping("/statistics")
    public ResponseEntity<ApiResponse<DashboardStatistics>> statistics() {
        return ResponseEntity.ok(ApiResponse.ok(dashboardService.statistics()));
    }

    @GetMapping("/revenue")
    public ResponseEntity<ApiResponse<List<RevenuePoint>>> revenue() {
        return ResponseEntity.ok(ApiResponse.ok(dashboardService.monthlyRevenue()));
    }

    @GetMapping("/recent-payments")
    public ResponseEntity<ApiResponse<List<PaymentResponse>>> recentPayments() {
        return ResponseEntity.ok(ApiResponse.ok(dashboardService.recentPayments()));
    }

    @GetMapping("/expiring-memberships")
    public ResponseEntity<ApiResponse<List<ExpiringMembershipResponse>>> expiringMemberships() {
        return ResponseEntity.ok(ApiResponse.ok(dashboardService.expiringMemberships()));
    }

    @GetMapping("/status-overview")
    public ResponseEntity<ApiResponse<MembershipStatusOverview>> statusOverview() {
        return ResponseEntity.ok(ApiResponse.ok(dashboardService.statusOverview()));
    }

    @GetMapping("/notifications")
    public ResponseEntity<ApiResponse<List<NotificationResponse>>> notifications() {
        return ResponseEntity.ok(ApiResponse.ok(notificationService.list(currentUserService.gymId())));
    }

    @GetMapping("/notifications/unread-count")
    public ResponseEntity<ApiResponse<Long>> unreadNotifications() {
        return ResponseEntity.ok(ApiResponse.ok(notificationService.unreadCount(currentUserService.gymId())));
    }

    @PostMapping("/notifications/read-all")
    public ResponseEntity<ApiResponse<Void>> markNotificationsRead() {
        notificationService.markAllRead(currentUserService.gymId());
        return ResponseEntity.ok(ApiResponse.ok("Notifications marked as read"));
    }

    @GetMapping("/activity-logs")
    public ResponseEntity<ApiResponse<List<ActivityLogResponse>>> activityLogs(
            @RequestParam(defaultValue = "20") int limit) {
        return ResponseEntity.ok(ApiResponse.ok(activityLogService.recent(currentUserService.gymId(), limit)));
    }
}