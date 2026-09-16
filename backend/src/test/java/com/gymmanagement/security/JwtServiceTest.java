package com.gymmanagement.security;

import com.gymmanagement.entity.enums.Role;
import org.junit.jupiter.api.Test;
import org.springframework.security.core.userdetails.User;

import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;

class JwtServiceTest {

    private final JwtService jwtService = new JwtService(
            "unit-test-secret-key-0123456789abcdef0123456789abcdef", 900000, 604800000);

    private UserPrincipal principal() {
        return new UserPrincipal(1L, "Admin", "admin@gym.com", "hash", 1L, Role.ADMIN.name(), true);
    }

    @Test
    void generatesAndParsesToken() {
        String token = jwtService.generateAccessToken(principal(), 1L, Role.ADMIN.name());
        assertThat(jwtService.extractUsername(token)).isEqualTo("admin@gym.com");
        assertThat(jwtService.extractUserId(token)).isEqualTo(1L);
        assertThat(jwtService.extractGymId(token)).isEqualTo(1L);
        assertThat(jwtService.extractRole(token)).isEqualTo(Role.ADMIN.name());
        assertThat(token).isNotBlank();
    }

    @Test
    void validatesTokenForMatchingUser() {
        String token = jwtService.generateAccessToken(principal(), 1L, Role.ADMIN.name());
        User user = new User("admin@gym.com", "hash", List.of());
        assertThat(jwtService.isValid(token, user)).isTrue();
    }

    @Test
    void hashesRefreshTokenDeterministically() {
        String hash1 = jwtService.hashRefreshToken("abc");
        String hash2 = jwtService.hashRefreshToken("abc");
        assertThat(hash1).isEqualTo(hash2).hasSize(64);
    }
}