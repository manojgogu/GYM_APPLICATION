package com.gymmanagement.dto.settings;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public record GymSettingsRequest(
        @NotBlank(message = "Gym name is required")
        @Size(max = 100)
        String name,

        @Pattern(regexp = "^$|^(\\+91[\\-\\s]?)?[0]?(91)?[6-9]\\d{9}$",
                message = "Enter a valid Indian phone number")
        String phone,

        @Email(message = "Enter a valid email address")
        String email,

        @Size(max = 255)
        String address,

        @Size(max = 100)
        String city,

        @Size(max = 100)
        String state,

        @Pattern(regexp = "^$|^\\d{6}$", message = "PIN code must be 6 digits")
        String pinCode
) {}