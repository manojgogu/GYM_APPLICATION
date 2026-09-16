package com.gymmanagement.dto.settings;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public record ProfileRequest(
        @NotBlank(message = "Name is required")
        @Size(max = 100)
        String name,

        @Email(message = "Enter a valid email address")
        @NotBlank(message = "Email is required")
        String email,

        @Pattern(regexp = "^$|^(\\+91[\\-\\s]?)?[0]?(91)?[6-9]\\d{9}$",
                message = "Enter a valid Indian phone number")
        String phone
) {}