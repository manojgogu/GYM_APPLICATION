# Gym Management System

A production-ready gym management platform for a single gym owner: members, membership plans,
memberships (with renewals and auto-computed status), payments, activity logs, notifications,
monthly revenue reports, and CSV/PDF export.

## Tech Stack

| Layer      | Technology                                                        |
| ---------- | ----------------------------------------------------------------- |
| Frontend   | React 18 · TypeScript · Vite · Tailwind CSS · Recharts · Axios |
| Backend    | Spring Boot 3.2 · Java 17 · Maven · Spring Security · JWT · JPA   |
| Database   | PostgreSQL 14+ (H2 in tests)                                      |

## Project Structure

```
gym-system/
├── backend/           Spring Boot REST API
│   ├── src/main/java/com/gymmanagement/
│   │   ├── controller/   REST controllers
│   │   ├── service/      business logic
│   │   ├── repository/   Spring Data JPA
│   │   ├── entity/       JPA entities
│   │   ├── dto/          request/response DTOs
│   │   ├── security/     JWT auth (access + rotating refresh tokens)
│   │   ├── exception/    global error handling
│   │   └── config/       security, OpenAPI, data seeder
│   └── src/test/         unit + integration tests (H2)
├── frontend/          React SPA (Vite)
│   └── src/
│       ├── pages/        dashboard, members, plans, memberships, payments, reports, settings
│       ├── components/   shared UI kit + business components
│       ├── services/     axios client + typed API layer
│       └── context/      auth + toast providers
├── database/schema.sql   PostgreSQL DDL
└── database/ERD.md       entity relationship documentation
```

## Prerequisites

- Java 17+
- Maven 3.8+
- Node.js 18+
- PostgreSQL 14+ (or use the bundled H2 profile with `-Dspring.profiles.active=dev-h2`)

## Backend Setup

1. Configure environment variables (or place them in a local `.env` / your shell profile):

   | Variable                  | Default            | Purpose                                |
   | ------------------------- | ------------------ | -------------------------------------- |
   | `DATABASE_URL`            | (required)         | JDBC URL, e.g. `jdbc:postgresql://localhost:5432/gym` |
   | `DATABASE_USERNAME`       | (required)         | DB user                                |
   | `DATABASE_PASSWORD`       | (required)         | DB password                            |
   | `JWT_SECRET`              | dev-only default   | **Set a strong secret in production**  |
   | `CORS_ALLOWED_ORIGINS`    | `http://localhost:5173` | Comma-separated list of allowed origins |
   | `SEED_DEMO_DATA`          | `true` (dev only)  | Seed demo data on startup              |
   | `SEED_ADMIN_PASSWORD`     | `Admin@123`        | Password for the seeded admin account  |

2. Create the database and apply the schema:

   ```bash
   psql -U postgres -c "CREATE DATABASE gym;"
   psql -U postgres -d gym -f database/schema.sql
   ```

3. Run the API:

   ```bash
   cd backend
   mvn spring-boot:run
   ```

   Swagger UI: <http://localhost:8080/swagger-ui.html>

**Demo login** (dev profile, seeded automatically): `admin@gym.com` / `Admin@123`

## Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

The dev server proxies `/api` to `http://localhost:8080` (see `vite.config.ts`). To point at a
remote API instead, create `frontend/.env`:

```
VITE_API_BASE_URL=https://api.example.com
```

### Enable workout video analysis

The form analyzer samples seven frames in the browser and sends those still images to the backend;
the full video stays on the device. To enable the OpenAI vision service, set `OPENAI_API_KEY` and
`AI_ANALYSIS_ENABLED=true` in the backend process environment. Set
`AI_ANALYSIS_PUBLIC_ENABLED=true` only for local FitSync demo use because FitSync's sign-in is stored
in the browser and is not connected to backend JWT authentication. In `frontend/.env`, set
`VITE_AI_ANALYZER_ENABLED=true`, then restart both servers. The server keeps the OpenAI key private.

## Scripts

| Command          | Where    | Purpose                          |
| ---------------- | -------- | -------------------------------- |
| `npm run dev`    | frontend | Start Vite dev server            |
| `npm run build`  | frontend | Type-check (`tsc -b`) + build    |
| `npm run lint`   | frontend | Type checking only (`tsc`)       |
| `mvn test`       | backend  | Run tests (H2)                   |
| `mvn package`    | backend  | Build the executable JAR         |

## Feature Highlights

- **Auth**: JWT access tokens (15 min) + SHA-256 hashed rotating refresh tokens; registration
  creates the gym automatically with the owner as admin.
- **Members**: add, edit, search, activate/deactivate, member codes (`GM00001`), member card view
  with membership history.
- **Plans**: unlimited plans (monthly/quarterly/yearly), features, active/inactive, price.
- **Memberships**: auto‑computed status — `ACTIVE`, `EXPIRING_SOON` (≤30 days),
  `EXPIRED`, `CANCELLED`; renewal chains link a new membership to the previous one.
- **Membership status derivation**: membership has no persisted status column; it's derived from
  dates via `MembershipStatusHelper`.
- **Payments**: record, search/filter by method/date, date-based summary, printable receipt view.
- **Dashboard**: KPI cards, 6-month revenue chart, membership status overview, recent payments,
  expiring memberships, activity feed, unread notifications (bell).
- **Reports**: date-range presets, revenue by month/plan/method, CSV and PDF export (OpenPDF).
- **Settings**: gym profile, admin profile, currency/date format and notification toggles.
- **Security**: BCrypt passwords, role-based access (`ADMIN`, `MANAGER`, `TRAINER`), CORS allow-list,
  global validated error responses, refresh token rotation.

## Deployment Notes

- Backend profile `prod` reads all secrets from environment variables and disables the data seeder.
- Serve the frontend build (`frontend/dist`) behind any static host and reverse-proxy `/api` and
  `/swagger-ui.html` to the backend, or serve it from the backend directly.
