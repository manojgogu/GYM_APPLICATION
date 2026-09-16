package com.gymmanagement.dto.member;

import com.gymmanagement.entity.enums.Gender;
import com.gymmanagement.entity.enums.MemberStatus;

import java.time.LocalDate;
import java.util.List;

public record MemberResponse(
        Long id,
        String memberCode,
        String firstName,
        String lastName,
        String fullName,
        String email,
        String phone,
        LocalDate dateOfBirth,
        Gender gender,
        String address,
        String city,
        String state,
        String pinCode,
        String photoUrl,
        String emergencyContactName,
        String emergencyContactPhone,
        LocalDate joiningDate,
        MemberStatus status,
        String notes,
        List<MembershipInfo> memberships,
        long totalSpent
) {}