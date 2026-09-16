package com.gymmanagement.controller;

import com.gymmanagement.dto.membership.MembershipCreateRequest;
import com.gymmanagement.dto.membership.MembershipRenewRequest;
import com.gymmanagement.dto.membership.MembershipResponse;
import com.gymmanagement.service.MembershipService;
import com.gymmanagement.util.ApiResponse;
import com.gymmanagement.util.PagedResponse;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/memberships")
@RequiredArgsConstructor
public class MembershipController {

    private final MembershipService membershipService;

    @GetMapping
    public ResponseEntity<ApiResponse<PagedResponse<MembershipResponse>>> list(
            @RequestParam(required = false) String search,
            @RequestParam(required = false) String status,
            @RequestParam(required = false) Long planId,
            @RequestParam(defaultValue = "startDate") String sortBy,
            @RequestParam(defaultValue = "desc") String sortDir,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        return ResponseEntity.ok(ApiResponse.ok(
                membershipService.list(search, status, planId, sortBy, sortDir, page, size)));
    }

    @GetMapping("/member/{memberId}")
    public ResponseEntity<ApiResponse<List<MembershipResponse>>> history(@PathVariable Long memberId) {
        return ResponseEntity.ok(ApiResponse.ok(membershipService.history(memberId)));
    }

    @PostMapping
    public ResponseEntity<ApiResponse<MembershipResponse>> create(
            @Valid @RequestBody MembershipCreateRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.ok(membershipService.create(request), "Membership assigned successfully"));
    }

    @PostMapping("/{id}/renew")
    public ResponseEntity<ApiResponse<MembershipResponse>> renew(
            @PathVariable Long id, @Valid @RequestBody MembershipRenewRequest request) {
        return ResponseEntity.ok(ApiResponse.ok(membershipService.renew(id, request), "Membership renewed successfully"));
    }

    @PostMapping("/{id}/cancel")
    public ResponseEntity<ApiResponse<Void>> cancel(@PathVariable Long id) {
        membershipService.cancel(id);
        return ResponseEntity.ok(ApiResponse.ok("Membership cancelled successfully"));
    }
}