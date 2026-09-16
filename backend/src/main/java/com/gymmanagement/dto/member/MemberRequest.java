package com.gymmanagement.dto.member;

import com.gymmanagement.entity.enums.Gender;
import com.gymmanagement.entity.enums.MemberStatus;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Past;
import jakarta.validation.constraints.PastOrPresent;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

import java.time.LocalDate;

public record MemberRequest(
        @NotBlank(message = "First name is required")
        @Size(max = 60, message = "First name must be at most 60 characters")
        String firstName,

        @NotBlank(message = "Last name is required")
        @Size(max = 60, message = "Last name must be at most 60 characters")
        String lastName,

        @Email(message = "Enter a valid email address")
        @Size(max = 100, message = "Email must be at most 100 characters")
        String email,

        @NotBlank(message = "Phone number is required")
        @Pattern(regexp = "^\\+91[\\-\\s]?[6-9]\\d{9}$|^[6-9]\\d{9}$",
                message = "Enter a valid Indian phone number")
        String phone,

        @Past(message = "Date of birth must be in the past")
        LocalDate dateOfBirth,

        Gender gender,

        @Size(max = 255, message = "Address must be at most 255 characters")
        String address,

        @Size(max = 100, message = "City must be at most 100 characters")
        String city,

        @Size(max = 100, message = "State must be at most 100 characters")
        String state,

        @Pattern(regexp = "^$|^\\d{6}$", message = "PIN code must be 6 digits")
        String pinCode,

        @Size(max = 500, message = "Photo URL must be at most 500 characters")
        String photoUrl,

        @Size(max = 100, message = "Emergency contact name must be at most 100 characters")
        String emergencyContactName,

        @Pattern(regexp = "^$|^\\+91[\\-\\s]?[6-9]\\d{9}$|^[6-9]\\d{9}$",
                message = "Enter a valid Indian phone number")
        String emergencyContactPhone,

        @PastOrPresent(message = "Joining date cannot be in the future")
        LocalDate joiningDate,

        MemberStatus status,

        @Size(max = 1000, message = "Notes must be at most 1000 characters")
        String notes
) {}