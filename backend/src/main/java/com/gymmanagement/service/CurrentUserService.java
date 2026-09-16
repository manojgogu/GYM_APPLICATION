package com.gymmanagement.service;

import com.gymmanagement.entity.Gym;
import com.gymmanagement.entity.User;
import com.gymmanagement.entity.enums.Role;
import com.gymmanagement.exception.UnauthorizedException;
import com.gymmanagement.repository.GymRepository;
import com.gymmanagement.repository.UserRepository;
import com.gymmanagement.security.UserPrincipal;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class CurrentUserService {

    private final UserRepository userRepository;
    private final GymRepository gymRepository;

    public UserPrincipal principal() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication == null || !(authentication.getPrincipal() instanceof UserPrincipal principal)) {
            throw new UnauthorizedException("Authentication required");
        }
        return principal;
    }

    @Transactional(readOnly = true)
    public User user() {
        return userRepository.findById(principal().getId())
                .orElseThrow(() -> new UnauthorizedException("Authentication required"));
    }

    public Long gymId() {
        return principal().getGymId();
    }

    @Transactional(readOnly = true)
    public Gym gym() {
        return gymRepository.findById(gymId())
                .orElseThrow(() -> new UnauthorizedException("Gym not found"));
    }

    @Transactional(readOnly = true)
    public boolean isAdmin() {
        return principal().getRole().equals(Role.ADMIN.name());
    }
}