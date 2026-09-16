package com.gymmanagement.util;

import com.gymmanagement.entity.Membership;
import com.gymmanagement.entity.enums.MembershipStatus;
import org.junit.jupiter.api.Test;

import java.time.LocalDate;

import static org.assertj.core.api.Assertions.assertThat;

class MembershipStatusHelperTest {

    private LocalDate today = LocalDate.of(2026, 9, 14);

    private Membership membership(LocalDate expiry) {
        Membership m = new Membership();
        m.setExpiryDate(expiry);
        m.setStatus(MembershipStatus.ACTIVE);
        return m;
    }

    @Test
    void identifiesActive() {
        assertThat(MembershipStatusHelper.computeStatus(membership(today.plusDays(60)), today))
                .isEqualTo(MembershipStatus.ACTIVE);
    }

    @Test
    void identifiesExpiringSoon() {
        assertThat(MembershipStatusHelper.computeStatus(membership(today.plusDays(15)), today))
                .isEqualTo(MembershipStatus.EXPIRING_SOON);
        assertThat(MembershipStatusHelper.computeStatus(membership(today.plusDays(30)), today))
                .isEqualTo(MembershipStatus.EXPIRING_SOON);
    }

    @Test
    void identifiesExpired() {
        assertThat(MembershipStatusHelper.computeStatus(membership(today.minusDays(1)), today))
                .isEqualTo(MembershipStatus.EXPIRED);
    }

    @Test
    void respectsCancelled() {
        Membership m = membership(today.plusDays(60));
        m.setStatus(MembershipStatus.CANCELLED);
        assertThat(MembershipStatusHelper.computeStatus(m, today)).isEqualTo(MembershipStatus.CANCELLED);
    }

    @Test
    void calculatesDaysRemaining() {
        assertThat(MembershipStatusHelper.daysRemaining(today.plusDays(10), today)).isEqualTo(10);
        assertThat(MembershipStatusHelper.daysRemaining(today.minusDays(3), today)).isEqualTo(-3);
    }
}