package com.gymmanagement.service;

import com.gymmanagement.dto.auth.AuthResponse;
import com.gymmanagement.dto.auth.LoginRequest;
import com.gymmanagement.dto.auth.RefreshTokenRequest;
import com.gymmanagement.dto.auth.RegisterRequest;
import com.gymmanagement.dto.auth.UserInfoResponse;
import com.gymmanagement.entity.Gym;
import com.gymmanagement.entity.RefreshToken;
import com.gymmanagement.entity.User;
import com.gymmanagement.entity.enums.Role;
import com.gymmanagement.exception.BadRequestException;
import com.gymmanagement.exception.UnauthorizedException;
import com.gymmanagement.repository.GymRepository;
import com.gymmanagement.repository.RefreshTokenRepository;
import com.gymmanagement.repository.UserRepository;
import com.gymmanagement.security.JwtService;
import com.gymmanagement.security.UserPrincipal;
import lombok.RequiredArgsConstructor;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;

@Service
@RequiredArgsConstructor
public class AuthService {

    private final UserRepository userRepository;
    private final GymRepository gymRepository;
    private final RefreshTokenRepository refreshTokenRepository;
    private final PasswordEncoder passwordEncoder;
    private final AuthenticationManager authenticationManager;
    private final JwtService jwtService;
    private final CurrentUserService currentUserService;

    @Transactional
    public AuthResponse register(RegisterRequest request) {
        if (userRepository.existsByEmailIgnoreCase(request.email())) {
            throw new BadRequestException("An account with this email already exists");
        }

        Gym gym = new Gym();
        gym.setName(request.gymName());
        gym.setCurrency("INR");
        gym.setDateFormat("dd/MM/yyyy");
        gym = gymRepository.save(gym);

        User user = new User();
        user.setGym(gym);
        user.setName(request.name());
        user.setEmail(request.email().toLowerCase().trim());
        user.setPhone(request.phone());
        user.setPasswordHash(passwordEncoder.encode(request.password()));
        user.setRole(Role.ADMIN);
        user.setActive(true);
        user = userRepository.save(user);

        return issueTokens(user);
    }

    @Transactional
    public AuthResponse login(LoginRequest request) {
        Authentication authentication;
        try {
            authentication = authenticationManager.authenticate(
                    new UsernamePasswordAuthenticationToken(request.email(), request.password()));
        } catch (BadCredentialsException | org.springframework.security.authentication.DisabledException ex) {
            throw new UnauthorizedException("Invalid email or password");
        }

        UserPrincipal principal = (UserPrincipal) authentication.getPrincipal();
        User user = userRepository.findByEmailIgnoreCase(principal.getEmail())
                .orElseThrow(() -> new UnauthorizedException("Invalid email or password"));

        if (!user.isActive()) {
            throw new UnauthorizedException("This account has been deactivated");
        }

        user.setLastLoginAt(LocalDateTime.now());
        userRepository.save(user);

        refreshTokenRepository.deleteByUserId(user.getId());

        return issueTokens(user);
    }

    @Transactional
    public AuthResponse refresh(RefreshTokenRequest request) {
        String hash = jwtService.hashRefreshToken(request.refreshToken());
        RefreshToken stored = refreshTokenRepository.findByTokenHash(hash)
                .orElseThrow(() -> new UnauthorizedException("Invalid or expired refresh token"));

        if (stored.isRevoked() || stored.getExpiresAt().isBefore(LocalDateTime.now())) {
            throw new UnauthorizedException("Refresh token has expired. Please log in again.");
        }

        User user = stored.getUser();
        stored.setRevoked(true);
        refreshTokenRepository.save(stored);

        return issueTokens(user);
    }

    @Transactional
    public void logout(String refreshToken) {
        String hash = jwtService.hashRefreshToken(refreshToken);
        refreshTokenRepository.findByTokenHash(hash)
                .ifPresent(token -> {
                    token.setRevoked(true);
                    refreshTokenRepository.save(token);
                });
        refreshTokenRepository.deleteByUserId(currentUserService.principal().getId());
    }

    @Transactional
    public UserInfoResponse me() {
        User user = currentUserService.user();
        return new UserInfoResponse(
                user.getId(),
                user.getName(),
                user.getEmail(),
                user.getPhone(),
                user.getRole(),
                user.getGym().getId(),
                user.getGym().getName());
    }

    private AuthResponse issueTokens(User user) {
        UserPrincipal principal = new UserPrincipal(
                user.getId(), user.getName(), user.getEmail(), user.getPasswordHash(),
                user.getGym().getId(), user.getRole().name(), user.isActive());

        String accessToken = jwtService.generateAccessToken(principal, user.getGym().getId(), user.getRole().name());

        String refreshToken = jwtService.generateRefreshToken();
        RefreshToken entity = new RefreshToken();
        entity.setUser(user);
        entity.setTokenHash(jwtService.hashRefreshToken(refreshToken));
        entity.setExpiresAt(LocalDateTime.now()
                .plusSeconds(jwtService.getRefreshExpirationMs() / 1000));
        refreshTokenRepository.save(entity);

        UserInfoResponse userInfo = new UserInfoResponse(
                user.getId(), user.getName(), user.getEmail(), user.getPhone(),
                user.getRole(), user.getGym().getId(), user.getGym().getName());

        return new AuthResponse(accessToken, refreshToken, "Bearer",
                jwtService.getAccessExpirationMs() / 1000, userInfo);
    }
}