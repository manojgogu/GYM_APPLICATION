-- ============================================================
-- Gym Management System - PostgreSQL schema
-- Version 1.0.0
--
-- In development the schema is created automatically by Hibernate
-- (ddl-auto: update). This file is the reference DDL for manual
-- provisioning / production (ddl-auto: validate).
-- ============================================================

CREATE TABLE gyms (
    id                BIGSERIAL PRIMARY KEY,
    name              VARCHAR(100) NOT NULL,
    phone             VARCHAR(20),
    email             VARCHAR(100),
    address           VARCHAR(255),
    city              VARCHAR(100),
    state             VARCHAR(100),
    pin_code          VARCHAR(10),
    logo_url          VARCHAR(500),
    currency          VARCHAR(10) NOT NULL DEFAULT 'INR',
    date_format       VARCHAR(20) NOT NULL DEFAULT 'dd/MM/yyyy',
    notify_expiring   BOOLEAN NOT NULL DEFAULT TRUE,
    notify_expired    BOOLEAN NOT NULL DEFAULT TRUE,
    notify_payment    BOOLEAN NOT NULL DEFAULT TRUE,
    created_at        TIMESTAMP NOT NULL,
    updated_at        TIMESTAMP NOT NULL,
    version           BIGINT
);

CREATE TABLE users (
    id              BIGSERIAL PRIMARY KEY,
    gym_id          BIGINT NOT NULL REFERENCES gyms(id),
    name            VARCHAR(100) NOT NULL,
    email           VARCHAR(100) NOT NULL,
    phone           VARCHAR(20),
    password_hash   VARCHAR(100) NOT NULL,
    role            VARCHAR(20) NOT NULL DEFAULT 'ADMIN',
    active          BOOLEAN NOT NULL DEFAULT TRUE,
    last_login_at   TIMESTAMP,
    created_at      TIMESTAMP NOT NULL,
    updated_at      TIMESTAMP NOT NULL,
    version         BIGINT,
    CONSTRAINT uk_users_email UNIQUE (email)
);

CREATE TABLE members (
    id                      BIGSERIAL PRIMARY KEY,
    gym_id                  BIGINT NOT NULL REFERENCES gyms(id),
    member_code             VARCHAR(20) NOT NULL,
    first_name              VARCHAR(60) NOT NULL,
    last_name               VARCHAR(60) NOT NULL,
    email                   VARCHAR(100),
    phone                   VARCHAR(20) NOT NULL,
    date_of_birth           DATE,
    gender                  VARCHAR(10),
    address                 VARCHAR(255),
    city                    VARCHAR(100),
    state                   VARCHAR(100),
    pin_code                VARCHAR(10),
    photo_url               VARCHAR(500),
    emergency_contact_name  VARCHAR(100),
    emergency_contact_phone VARCHAR(20),
    joining_date            DATE NOT NULL,
    status                  VARCHAR(10) NOT NULL DEFAULT 'ACTIVE',
    notes                   VARCHAR(1000),
    created_at              TIMESTAMP NOT NULL,
    updated_at              TIMESTAMP NOT NULL,
    version                 BIGINT,
    CONSTRAINT uk_members_code UNIQUE (member_code)
);

CREATE TABLE membership_plans (
    id            BIGSERIAL PRIMARY KEY,
    gym_id        BIGINT NOT NULL REFERENCES gyms(id),
    name          VARCHAR(100) NOT NULL,
    duration      INTEGER NOT NULL,
    duration_unit VARCHAR(10) NOT NULL,
    price         NUMERIC(12, 2) NOT NULL,
    description   VARCHAR(1000),
    active        BOOLEAN NOT NULL DEFAULT TRUE,
    created_at    TIMESTAMP NOT NULL,
    updated_at    TIMESTAMP NOT NULL,
    version       BIGINT
);

CREATE TABLE plan_features (
    plan_id BIGINT NOT NULL REFERENCES membership_plans(id),
    feature VARCHAR(255)
);

CREATE TABLE memberships (
    id            BIGSERIAL PRIMARY KEY,
    gym_id        BIGINT NOT NULL REFERENCES gyms(id),
    member_id     BIGINT NOT NULL REFERENCES members(id),
    plan_id       BIGINT NOT NULL REFERENCES membership_plans(id),
    start_date    DATE NOT NULL,
    expiry_date   DATE NOT NULL,
    amount        NUMERIC(12, 2) NOT NULL,
    status        VARCHAR(20) NOT NULL DEFAULT 'ACTIVE',
    renewal_of_id BIGINT REFERENCES memberships(id),
    renewed_to_id BIGINT,
    created_at    TIMESTAMP NOT NULL,
    updated_at    TIMESTAMP NOT NULL,
    version       BIGINT
);
CREATE INDEX idx_memberships_member ON memberships (member_id);
CREATE INDEX idx_memberships_expiry ON memberships (expiry_date);

CREATE TABLE payments (
    id                    BIGSERIAL PRIMARY KEY,
    gym_id                BIGINT NOT NULL REFERENCES gyms(id),
    member_id             BIGINT NOT NULL REFERENCES members(id),
    membership_id         BIGINT REFERENCES memberships(id),
    amount                NUMERIC(12, 2) NOT NULL,
    payment_date          DATE NOT NULL,
    payment_method        VARCHAR(20) NOT NULL,
    transaction_reference VARCHAR(100),
    notes                 VARCHAR(1000),
    received_by           BIGINT REFERENCES users(id),
    created_at            TIMESTAMP NOT NULL,
    updated_at            TIMESTAMP NOT NULL,
    version               BIGINT
);
CREATE INDEX idx_payments_member ON payments (member_id);
CREATE INDEX idx_payments_date ON payments (payment_date);

CREATE TABLE refresh_tokens (
    id          BIGSERIAL PRIMARY KEY,
    user_id     BIGINT NOT NULL REFERENCES users(id),
    token_hash  VARCHAR(128) NOT NULL,
    expires_at  TIMESTAMP NOT NULL,
    revoked     BOOLEAN NOT NULL DEFAULT FALSE,
    created_at  TIMESTAMP NOT NULL,
    CONSTRAINT uk_refresh_tokens_hash UNIQUE (token_hash)
);

CREATE TABLE activity_logs (
    id          BIGSERIAL PRIMARY KEY,
    gym_id      BIGINT NOT NULL REFERENCES gyms(id),
    user_id     BIGINT REFERENCES users(id),
    action_type VARCHAR(40) NOT NULL,
    description VARCHAR(1000) NOT NULL,
    entity_type VARCHAR(30),
    entity_id   BIGINT,
    created_at  TIMESTAMP NOT NULL,
    updated_at  TIMESTAMP NOT NULL,
    version     BIGINT
);
CREATE INDEX idx_activity_gym_created ON activity_logs (gym_id, created_at);

CREATE TABLE notifications (
    id          BIGSERIAL PRIMARY KEY,
    gym_id      BIGINT NOT NULL REFERENCES gyms(id),
    type        VARCHAR(30) NOT NULL,
    title       VARCHAR(200) NOT NULL,
    message     VARCHAR(500) NOT NULL,
    is_read     BOOLEAN NOT NULL DEFAULT FALSE,
    created_at  TIMESTAMP NOT NULL,
    updated_at  TIMESTAMP NOT NULL,
    version     BIGINT
);
CREATE INDEX idx_notifications_gym ON notifications (gym_id, is_read);