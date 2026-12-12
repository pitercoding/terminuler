# Terminuler

A full-stack appointment booking app. Customers pick a weekday, choose a free one-hour slot and leave their contact details. An administrator signs in to a protected dashboard to follow what is coming up, search and filter appointments and cancel them.

It is a portfolio project: a Next.js frontend, a Go REST API and PostgreSQL, with Clerk for authentication and Resend for email.

**Live demo:** [terminuler.vercel.app](https://terminuler.vercel.app/) · **API docs:** [terminuler-api.onrender.com/docs](https://terminuler-api.onrender.com/docs)

The API runs on a free plan and sleeps when idle, so the first request can take up to a minute. Please use made-up contact details.

[![CI](https://github.com/pitercoding/terminuler/actions/workflows/ci.yml/badge.svg)](https://github.com/pitercoding/terminuler/actions/workflows/ci.yml)
![Go](https://img.shields.io/badge/Go-1.26-00ADD8?logo=go&logoColor=white)
![Next.js](https://img.shields.io/badge/Next.js-16-000000?logo=nextdotjs&logoColor=white)
![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black)
![TypeScript](https://img.shields.io/badge/TypeScript-5.9-3178C6?logo=typescript&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-18-4169E1?logo=postgresql&logoColor=white)
![Docker](https://img.shields.io/badge/Docker-Compose-2496ED?logo=docker&logoColor=white)
![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)

---

## Contents

- [Demo and hosting](#demo-and-hosting)
- [Screenshots](#screenshots)
- [Features](#features)
- [Tech stack](#tech-stack)
- [Architecture](#architecture)
- [Project structure](#project-structure)
- [Getting started](#getting-started)
- [Environment variables](#environment-variables)
- [Database](#database)
- [Authentication and admin dashboard](#authentication-and-admin-dashboard)
- [Email](#email)
- [Testing](#testing)
- [CI](#ci)
- [Production deployment](#production-deployment)
- [Security](#security)
- [API](#api)
- [Technical decisions](#technical-decisions)
- [Known limitations](#known-limitations)
- [Project status](#project-status)
- [License](#license)
- [Author](#author)

---

## Demo and hosting

| Component | Platform | URL |
| --- | --- | --- |
| Frontend (Next.js) | Vercel | [terminuler.vercel.app](https://terminuler.vercel.app/) |
| Backend API (Go) | Render | [terminuler-api.onrender.com](https://terminuler-api.onrender.com/health) |
| API documentation | Render (served by the API) | [terminuler-api.onrender.com/docs](https://terminuler-api.onrender.com/docs) |
| Database | PostgreSQL on Neon (free tier), used only by the API | private |
| Admin authentication | Clerk (development instance) | – |
| Email delivery | Resend | – |

The public deployment is a demo, so please use made-up contact details. The admin dashboard only lets in one configured Clerk user: visitors can try the booking flow, but not the admin area. The API runs on Render's free tier, so after a period without traffic the first request can take up to about a minute while the service wakes up.

---

## Screenshots

All names and contact details are fictional.

| Choose a time | Enter your details | Confirmation |
| --- | --- | --- |
| ![Date picker with the available one-hour slots](docs/images/available-times.png) | ![Selected slot and the contact form](docs/images/customer-details.png) | ![Appointment confirmed screen](docs/images/booking-confirmation.png) |

**Admin dashboard**

![Admin dashboard with summary cards, filters, the appointment table and pagination](docs/images/admin-dashboard.png)

<p>
  <img src="docs/images/mobile-available-times.png" alt="Booking page on a phone" width="260">
  &nbsp;&nbsp;
  <img src="docs/images/mobile-admin-dashboard.png" alt="Admin appointment list on a phone" width="260">
</p>

---

## Features

### Public booking

- Pick a weekday up to 60 days ahead and choose one of the free one-hour slots between 08:00 and 16:00. Booked slots and slots that have already started are not offered.
- Enter name, email and phone, then confirm. The confirmation screen shows the date, time and email address.
- Double booking is handled: if someone else takes the slot first, the page says so, reloads the times and keeps the details already typed.
- Loading, empty and error states, with hints for weekends, out-of-range dates and a server that is waking up.
- Keyboard-friendly, labelled controls and a responsive layout.

### Admin dashboard (`/admin`)

- Protected by Clerk sign-in; only the user in `ADMIN_CLERK_USER_ID` can read or change data.
- Summary cards: next appointment, today and everything still ahead.
- Appointments from today onwards with their status (Confirmed or Cancelled), ten per page.
- Search by name, email or phone, filter by status and clear the filters.
- Cancel a confirmed appointment after a confirmation dialog. The customer is emailed and the slot becomes bookable again. The cancelled appointment stays in the list.
- Table on wide screens, stacked cards on smaller ones.

### Backend

- Go REST API on the standard library router, layered as handlers, services and repositories.
- All business rules are enforced on the server.
- Embedded migrations, double-booking protection in the database and soft cancellation.
- Per-client rate limiting, health check, access log, security headers, server timeouts and graceful shutdown.
- OpenAPI 3.1 specification with Swagger UI.

---

## Tech stack

| Layer | Technology |
| --- | --- |
| Frontend | Next.js 16 (App Router), React 19, TypeScript 5.9, Tailwind CSS 4, `@clerk/nextjs` 7 |
| Backend | Go 1.26 (`net/http`), Clerk Go SDK v2, `pgx` v5, `golang-migrate` v4, `resend-go` v4 |
| Database | PostgreSQL 18 |
| Testing | Go `testing`, Playwright (Chromium) |
| Infrastructure | Docker, Docker Compose, GitHub Actions, Dependabot, Vercel, Render, Neon, Node.js 24 |

---

## Architecture

```mermaid
flowchart LR
  B[Browser] -->|same-origin /api/*| N["Next.js<br/>pages and API proxy"]
  N -->|Clerk token or proxy secret| G["Go API<br/>handlers, services, repositories"]
  G --> P[(PostgreSQL)]
  G --> C[Clerk]
  G --> R[Resend]
```

- **The browser never calls the Go API directly.** Next.js route handlers on the same origin forward the requests to `API_URL`, so there is no CORS setup and the API address and secrets stay on the server.
- **Admin requests** carry the Clerk session token, which the API verifies itself.
- **Bookings** carry the client IP and a shared proxy secret, so the rate limiter can tell customers apart.
- **The proxy is not the security boundary.** The API is public and does its own validation, authorization and rate limiting.

[`frontend/src/proxy.ts`](frontend/src/proxy.ts) is the Next.js 16 *proxy* file (formerly `middleware.ts`), which only runs the Clerk middleware. The API proxy is the set of route handlers in [`frontend/src/app/api`](frontend/src/app/api).

---

## Project structure

```text
terminuler/
├── .github/
│   ├── workflows/ci.yml            # CI: backend, frontend, Docker and E2E jobs
│   ├── dependabot.yml              # Monthly dependency updates
│   └── PULL_REQUEST_TEMPLATE.md
├── docker-compose.yml              # PostgreSQL, API and frontend
├── .env.example                    # Template for the repository-root .env
├── docs/images/                    # README screenshots
├── LICENSE
│
├── backend/                        # Go API (module github.com/pitercoding/terminuler)
│   ├── Dockerfile                  # Multi-stage image with the api and migrate binaries
│   ├── cmd/
│   │   ├── api/                    # HTTP server: wiring, timeouts, graceful shutdown
│   │   ├── migrate/                # Applies pending migrations and exits
│   │   └── e2edb/                  # Creates, migrates and empties the *_test database for E2E
│   └── internal/
│       ├── apidocs/                # OpenAPI specification and Swagger UI
│       ├── auth/                   # Clerk token verification, admin-only middleware
│       ├── config/                 # Environment variables, defaults and validation
│       ├── database/               # Connection pool, migration runner
│       │   └── migrations/         # Embedded SQL migrations
│       ├── email/                  # Sender interface, Resend and log implementations
│       ├── handlers/               # HTTP handlers, JSON decoding, error mapping
│       ├── middleware/             # Security headers, access log
│       ├── models/                 # Appointment model and status
│       ├── ratelimit/              # Sliding-window limiter, client IP resolver
│       ├── repositories/           # SQL queries
│       ├── routes/                 # Route registration
│       └── services/               # Business rules
│
└── frontend/                       # Next.js application
    ├── Dockerfile                  # Standalone production image
    ├── next.config.ts              # Security headers, x-powered-by disabled
    ├── playwright.config.ts        # Starts the API and Next.js for E2E runs
    ├── src/
    │   ├── proxy.ts                # Clerk middleware (Next.js 16 "proxy" file)
    │   ├── app/
    │   │   ├── page.tsx            # Public booking flow
    │   │   ├── admin/              # Admin dashboard (layout requires a session)
    │   │   └── api/                # Route handlers proxying to the Go API
    │   ├── components/             # Booking components; admin/ holds the dashboard ones
    │   ├── hooks/                  # Loading of the admin appointments
    │   ├── lib/                    # API proxy helpers, dates, summary, scrolling, site data
    │   └── services/               # Typed fetch client for the route handlers
    └── tests/e2e/                  # Playwright specs
```

---

## Getting started

### Prerequisites

| Tool | Notes |
| --- | --- |
| [Git](https://git-scm.com/) | Any recent version |
| [Docker](https://www.docker.com/) with Compose | Runs PostgreSQL, or the whole stack |
| [Clerk](https://clerk.com/) account | Free development instance |
| Go | Only to run the API on your machine (version in `backend/go.mod`) |
| Node.js 24 | Only to run the frontend on your machine (`frontend/.nvmrc`) |
| Resend account | Optional |

### Clone and configure

```bash
git clone https://github.com/pitercoding/terminuler.git
cd terminuler
cp .env.example .env
```

In `.env`, set a password in `POSTGRES_PASSWORD` and `DATABASE_URL` (the same in both), `CLERK_SECRET_KEY` and `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY`.

### Option A: run everything with Docker

```bash
docker compose up --build
```

Emails are only written to the API log unless `EMAIL_PROVIDER=resend` is set.

### Option B: run the apps on your machine

Set `EMAIL_PROVIDER=log` in `.env` to skip Resend, and create `frontend/.env.local` with `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` and `CLERK_SECRET_KEY`.

```bash
docker compose up -d postgres

# terminal 1
cd backend
go run ./cmd/migrate
go run ./cmd/api

# terminal 2
cd frontend
npm ci
npm run dev
```

`go run ./cmd/api` does not apply migrations: run `cmd/migrate` first, and again after pulling new ones.

### Set up the admin user

1. Open <http://localhost:3000/admin> and sign up.
2. Copy your user ID (`user_...`) from the Clerk dashboard into `ADMIN_CLERK_USER_ID` in `.env`.
3. Restart the API (with Docker: `docker compose up -d`) and reload the page.

### Local URLs

| Service | URL |
| --- | --- |
| Booking page | <http://localhost:3000> |
| Admin dashboard | <http://localhost:3000/admin> |
| Go API | <http://localhost:8080> |
| API documentation | <http://localhost:8080/docs> |
| PostgreSQL | `localhost:5433` |
| E2E API and web (started by Playwright) | `localhost:8081` and `localhost:3001` |

---

## Environment variables

Every variable is described in [`.env.example`](.env.example). Never commit real values.

### Backend: root `.env` locally, Render in production

| Variable | Required | Default | Purpose |
| --- | --- | --- | --- |
| `DATABASE_URL` | Yes | – | PostgreSQL connection string |
| `CLERK_SECRET_KEY` | Yes | – | Verifies admin session tokens |
| `ADMIN_CLERK_USER_ID` | Yes | – | The only user allowed on the admin endpoints |
| `PORT` | No | `8080` | HTTP port |
| `APP_TIMEZONE` | No | `UTC` | Timezone of the business hours |
| `APPOINTMENT_RATE_LIMIT` | No | `5` | Bookings per client per minute |
| `TRUSTED_PROXIES` | No | empty | CIDRs or IPs allowed to send `X-Real-IP` |
| `API_PROXY_SECRET` | In production | empty | Secret sent by the proxy, at least 32 characters |
| `EMAIL_PROVIDER` | No | `resend` | `resend` sends emails, `log` only logs them |
| `RESEND_API_KEY` | With `resend` | – | Resend API key |
| `RESEND_FROM_EMAIL` | No | `onboarding@resend.dev` | Sender address |

### Docker Compose and tests: root `.env`

| Variable | Purpose |
| --- | --- |
| `POSTGRES_DB`, `POSTGRES_USER`, `POSTGRES_PASSWORD` | Initialize the local database; must match `DATABASE_URL` |
| `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` | Build the frontend image |
| `API_PORT`, `WEB_PORT` | Host ports of the containers (8080 and 3000) |
| `TEST_DATABASE_URL` | Go integration tests; must be exported in the shell |
| `E2E_DATABASE_URL` | Optional Playwright database; its name must end in `_test` |
| `E2E_CLERK_ADMIN_EMAIL`, `E2E_CLERK_ADMIN_USER_ID` | Test admin of the Clerk development instance |

### Frontend: `frontend/.env.local` locally, Vercel in production

| Variable | Exposure | Purpose |
| --- | --- | --- |
| `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` | Public | Clerk publishable key |
| `CLERK_SECRET_KEY` | Server only | Same value as the API's |
| `API_URL` | Server only | Address of the Go API; required in production |
| `API_PROXY_SECRET` | Server only | Same value as the API's |

---

## Database

A single `appointments` table, created and changed by the migrations in [`backend/internal/database/migrations`](backend/internal/database/migrations):

1. `000001_create_appointments`: date, start and end time, customer name, phone and email, and `created_at`.
2. `000002_add_appointment_status`: adds `status` (`confirmed` or `cancelled`) and `cancelled_at`, with check constraints that keep them consistent.

- **Soft cancellation.** Cancelling sets the status and timestamp; the row is never deleted.
- **Double-booking protection.** A partial unique index on `(appointment_date, start_time) WHERE status = 'confirmed'` allows one confirmed appointment per slot. The API inserts directly instead of checking first, and maps the unique violation to `409 Conflict`.
- **Migrations** are embedded in the Go binaries. The Docker image applies them on every start; locally, run `go run ./cmd/migrate`.

To open a SQL shell on the local database:

```bash
docker compose exec postgres sh -c 'psql -U "$POSTGRES_USER" -d "$POSTGRES_DB"'
```

---

## Authentication and admin dashboard

Clerk handles sign-in. The app has no user table and there is a single admin, identified by Clerk user ID. Access is checked at three levels:

1. **Admin page.** The layout calls `auth.protect()`, so a signed-out visitor is redirected to sign-in before anything is rendered.
2. **Route handlers.** `/api/admin/*` answer `401` without a session, and otherwise forward the session token.
3. **Go API.** `/admin/*` verify the token (`401`) and compare the user with `ADMIN_CLERK_USER_ID` (`403`).

The Go API is the authority: any signed-in user can open the page, but only the configured admin can see or cancel appointments.

---

## Email

`EMAIL_PROVIDER` selects how emails are delivered.

| Value | Behavior |
| --- | --- |
| `resend` (default) | Sends the confirmation and cancellation emails through Resend. Requires `RESEND_API_KEY` |
| `log` | Writes them to the API log. Used in development and E2E tests |

- Emails are sent after the booking or cancellation is stored. A failure is logged and the request still succeeds. They are not retried.
- Without a domain verified in Resend, the default sender only delivers to the Resend account owner.

---

## Testing

### Backend

```bash
cd backend
go test ./...
go vet ./...

# integration tests against PostgreSQL
TEST_DATABASE_URL="postgres://terminuler:<password>@localhost:5433/terminuler" go test -tags=integration ./...
```

Unit tests cover configuration, booking rules, handlers, routes, authorization, rate limiting, middleware and the OpenAPI specification. Integration tests create their own schema and include concurrent bookings of the same slot.

### Frontend

```bash
cd frontend
npx next typegen && npx tsc --noEmit
npm run lint
npm run build
```

### End to end

```bash
cd frontend
npx playwright install chromium   # first time only
npm run test:e2e
```

Only PostgreSQL has to be running. Playwright starts its own API and frontend and uses the `terminuler_test` database, emptied on every run. The admin tests need the test admin variables and are skipped without them.

| Spec | What it covers |
| --- | --- |
| `booking.spec.ts` | A full booking; the slot is no longer offered afterwards |
| `booking-conflict.spec.ts` | Two browsers pick the same slot |
| `booking-guidance.spec.ts` | Demo notice, empty-date hints and slow-server message |
| `admin.spec.ts` | Listing, search, filter, pagination, summary and cancellation |
| `security.spec.ts` | Security headers and access without a session |
| `api-proxy.spec.ts` | Proxy status forwarding, timeouts and content type |
| `seo.spec.ts` | Metadata, `robots.txt` and sitemap |

---

## CI

[`.github/workflows/ci.yml`](.github/workflows/ci.yml) runs on pushes to `main` and on pull requests.

| Job | Steps |
| --- | --- |
| Backend (Go) | Formatting, `go vet`, unit and integration tests with `-race`, `govulncheck` |
| Frontend (Next.js) | Type check, lint, build, `npm audit` |
| Docker (Compose) | Builds and starts the whole stack, then calls the API through the frontend |
| E2E (Playwright) | Runs after the first two; uploads traces on failure |

The workflow needs four secrets: `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY`, `CLERK_SECRET_KEY`, `E2E_CLERK_ADMIN_EMAIL` and `E2E_CLERK_ADMIN_USER_ID` (also registered as Dependabot secrets).

---

## Production deployment

- **API on Render**, built from [`backend/Dockerfile`](backend/Dockerfile), a static binary running as a non-root user. The container applies the migrations and then starts the API. Health check path: `/health`, which also pings the database.
- **Database on Neon.** Use the direct connection string (not the pooler), because migrations run on start, and keep `sslmode=require`.
- **Frontend on Vercel**, built from `frontend/`, with `API_URL` pointing to the Render service.
- **Shared values.** `CLERK_SECRET_KEY` and `API_PROXY_SECRET` must match on Vercel and Render. Without the proxy secret, all bookings share one rate limit.
- **Clerk** uses a development instance, a deliberate choice for a demo with a single admin. All Clerk values must come from the same instance.

---

## Security

A reasonable baseline for a small public demo, not a complete security program.

- Clerk sessions are verified by the API on every admin request, and only the configured user is accepted.
- Secrets stay on the server; `.env` files are not committed or copied into images.
- `X-Real-IP` is trusted only from `TRUSTED_PROXIES` or with the proxy secret, compared in constant time.
- Bookings are rate limited (`429` with `Retry-After`; IPv6 grouped by `/64`).
- Bookings must be `application/json`, at most 1 MiB, with no unknown fields; every field and business rule is validated on the server.
- Parameterized SQL, generic messages for unexpected errors, and no query strings or headers in the access log.
- Security headers on both apps, HTTP timeouts, a capped connection pool and non-root containers.

---

## API

Base URLs: `https://terminuler-api.onrender.com` and `http://localhost:8080`. Interactive documentation is at `/docs` and the OpenAPI specification at `/openapi.yaml`. Errors use one shape: `{"error": "message"}`.

| Method | Path | Access | Purpose |
| --- | --- | --- | --- |
| `GET` | `/health` | Public | Service and database check |
| `GET` | `/appointments/availability?date=YYYY-MM-DD` | Public | Free slots of a date |
| `POST` | `/appointments` | Public, rate limited | Creates a booking (`201`, `400`, `409`, `413`, `415`, `429`) |
| `GET` | `/admin/appointments` | Admin | Appointments from today onwards |
| `DELETE` | `/admin/appointments/{id}` | Admin | Cancels an appointment (`204`, `400`, `404`) |

```bash
curl -X POST http://localhost:8080/appointments \
  -H "Content-Type: application/json" \
  -d '{
    "appointment_date": "<a weekday, YYYY-MM-DD>",
    "start_time": "13:00",
    "end_time": "14:00",
    "customer_name": "Racha Cuca",
    "customer_phone": "+49 151 23456789",
    "customer_email": "racha.cuca@example.com"
  }'
```

---

## Technical decisions

- **Go with the standard library.** Its routing patterns are enough for a handful of endpoints without a framework.
- **Next.js as UI and proxy.** Same-origin requests mean no CORS, and secrets stay on the server.
- **PostgreSQL owns booking integrity.** A partial unique index cannot race the way an application-level check can.
- **Soft cancellation** keeps the history and still frees the slot.
- **Clerk** instead of custom password handling; with one admin, authorization is a user ID comparison.
- **Business rules with an injected clock**, so time-dependent rules are tested deterministically. Dates travel as plain `YYYY-MM-DD`.
- **No Redis, queue or ORM.** One instance and one table do not need them.

---

## Known limitations

- A single admin, fixed business hours, no holidays and no rescheduling.
- The dashboard only shows appointments from today onwards, and paginates them in the browser.
- The dashboard summary uses the clock of the admin's browser, not `APP_TIMEZONE`.
- The rate limiter lives in memory, per API instance.
- Emails are not retried, and without a verified Resend domain only the account owner receives them.
- The demo uses a Clerk development instance and free hosting plans with cold starts.
- The interface is English only, with a light theme only.

---

## Project status

Portfolio project, functional, tested and deployed. It is not a commercial product.

---

## License

This project is licensed under the **[MIT License](LICENSE)**.

## Author

**Piter Gomes** — Computer Science Student & Full-Stack Developer

[Email](mailto:piterg.bio@gmail.com) | [LinkedIn](https://www.linkedin.com/in/piter-gomes-4a39281a1/) | [GitHub](https://github.com/pitercoding) | [Portfolio](https://portfolio-pitergomes.vercel.app/)
