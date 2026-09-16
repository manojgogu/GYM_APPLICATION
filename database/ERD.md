# Database Design (ER)

## Relationships

```
Gym (gyms)
  |
  +-- Users (users)                      1:N  - staff/admin accounts
  |
  +-- Members (members)                  1:N  - each member belongs to one gym
  |
  +-- Membership Plans (membership_plans) 1:N - each plan belongs to one gym
  |
  +-- Memberships (memberships)          1:N  - assignment of a plan to a member
  |     |
  |     +-- (self) renewal_of / renewed_to  - chain for renewal history
  |
  +-- Payments (payments)                1:N  - every payment belongs to a gym
  |     |     + member_id -> members.id
  |     |     + membership_id -> memberships.id (nullable)
  |     |     + received_by -> users.id
  |
  +-- Activity logs (activity_logs)      1:N
  |
  +-- Notifications (notifications)      1:N
```

## Tenancy

Every business table carries a `gym_id` foreign key. All repository queries
filter by `gym_id`, so data between gyms is never mixed. This prepares the
application for a multi-gym (multi-tenant by row) rollout later.

## Tables

| Table              | Purpose                                              |
| ------------------ | ---------------------------------------------------- |
| gyms               | Gym profile + currency, date format, notification prefs |
| users              | Staff accounts. Role: ADMIN / MANAGER / TRAINER (bcrypt password) |
| refresh_tokens     | Hashed JWT refresh tokens for secure logout and session rotation |
| members            | Gym members with contact, demographics and status     |
| membership_plans   | Reusable plans (Monthly, Quarterly, ...) with features |
| memberships        | Plan assigned to a member, with start/expiry + amount |
| payments           | Payments, optionally linked to a membership           |
| activity_logs      | Audit trail of admin actions                          |
| notifications      | In-app notifications (expiry alerts, payments, ...)   |

## Key rules

- Membership expiry is calculated from plan duration at creation/renewal.
- A membership's effective status is derived from dates:
  - `ACTIVE`        -> expiry >= today + 31 days
  - `EXPIRING_SOON` -> today <= expiry <= today + 30 days
  - `EXPIRED`       -> expiry < today
  - `CANCELLED`     -> explicitly cancelled by admin
- Renewal creates a new membership row chained to the previous one
  (`renewal_of_id` / `renewed_to_id`).

## Full DDL

See [schema.sql](schema.sql).