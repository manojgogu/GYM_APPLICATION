package com.gymmanagement.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

@Entity
@Table(name = "gyms")
@Getter
@Setter
public class Gym extends BaseEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 100)
    private String name;

    @Column(length = 20)
    private String phone;

    @Column(length = 100)
    private String email;

    @Column(length = 255)
    private String address;

    @Column(length = 100)
    private String city;

    @Column(length = 100)
    private String state;

    @Column(length = 10)
    private String pinCode;

    @Column(name = "logo_url", length = 500)
    private String logoUrl;

    @Column(nullable = false, length = 10)
    private String currency = "INR";

    @Column(name = "date_format", nullable = false, length = 20)
    private String dateFormat = "dd/MM/yyyy";

    @Column(name = "notify_expiring", nullable = false)
    private boolean notifyExpiring = true;

    @Column(name = "notify_expired", nullable = false)
    private boolean notifyExpired = true;

    @Column(name = "notify_payment", nullable = false)
    private boolean notifyPayment = true;
}