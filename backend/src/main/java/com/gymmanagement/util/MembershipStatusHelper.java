package com.gymmanagement.util;

import com.gymmanagement.entity.Membership;
import com.gymmanagement.entity.enums.MembershipStatus;

import java.time.LocalDate;
import java.time.temporal.ChronoUnit;
import java.util.List;

public final class MembershipStatusHelper {

    public static final int EXPIRING_SOON_DAYS = 30;

    private MembershipStatusHelper() {
    }

    public static MembershipStatus computeStatus(Membership membership, LocalDate today) {
        if (membership.getStatus() == MembershipStatus.CANCELLED) {
            return MembershipStatus.CANCELLED;
        }
        if (membership.getExpiryDate().isBefore(today)) {
            return MembershipStatus.EXPIRED;
        }
        if (!membership.getExpiryDate().isAfter(today.plusDays(EXPIRING_SOON_DAYS))) {
            return MembershipStatus.EXPIRING_SOON;
        }
        return MembershipStatus.ACTIVE;
    }

    public static long daysRemaining(LocalDate expiryDate, LocalDate today) {
        return ChronoUnit.DAYS.between(today, expiryDate);
    }

    public static long countActive(List<Membership> memberships, LocalDate today) {
        return memberships.stream()
                .filter(m -> computeStatus(m, today) == MembershipStatus.ACTIVE)
                .count();
    }
}