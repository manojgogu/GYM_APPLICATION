package com.gymmanagement.dto.payment;

import com.gymmanagement.entity.enums.PaymentMethod;

import java.math.BigDecimal;
import java.time.LocalDate;

public record PaymentResponse(
        Long id,
        String paymentCode,
        Long memberId,
        String memberCode,
        String memberName,
        String memberPhone,
        Long membershipId,
        BigDecimal amount,
        LocalDate paymentDate,
        PaymentMethod paymentMethod,
        String transactionReference,
        String notes,
        String receivedByName,
        java.time.LocalDateTime createdAt
) {}