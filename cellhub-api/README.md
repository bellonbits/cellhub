# CELLHUB Platform — Production Backend API Architecture

Production-grade, modular monolith backend powering **CELLHUB**, a Christian youth social and community fellowship platform.

---

## 1. Technology Stack

| Technology | Purpose | Implementation |
|---|---|---|
| **NestJS 10** | Enterprise Backend Framework | Modular Domain Architecture, Dependency Injection |
| **Fastify** | High-performance HTTP Engine | `@fastify/cookie`, `@fastify/cors`, `@fastify/helmet` |
| **PostgreSQL 16** | Relational Database | 38 Normalized Tables, Foreign Keys, Unique Indexes |
| **Prisma ORM** | Type-safe Data Access & Migrations | Declarative Schema, Client v5.22, Seed Scripts |
| **Redis 7** | Sessions & Caching | In-memory session store with TTL, Atomic Rate Limiters |
| **Socket.IO** | Real-time Communication | Handshake session cookie authentication, Private rooms |
| **Argon2id** | Cryptographic Password Hashing | 64MB memory cost, 3 iterations, 2 parallelism lanes |
| **Otplib & QRCode** | Multi-Factor Authentication | Time-based One-Time Passwords (TOTP) + Recovery codes |
| **AWS S3 / MinIO** | Secure Object Storage | Pre-signed upload URLs, MIME verification, 15MB limit |
| **OpenAPI / Swagger** | Interactive API Documentation | Interactive UI at `/api/docs` with cookie auth |
| **Jest & Supertest** | Automated Testing | Unit tests, Security policy tests, Session lifecycle tests |

---

## 2. Security & Session Architecture

### Server-Side Opaque Session Management
1. **No JWTs in Web Storage**: Raw authentication tokens are never stored in `localStorage` or `sessionStorage` where XSS attacks can extract them.
2. **Cryptographic Opaque Identifiers**: 64-character base64url high-entropy session tokens are issued into an `HttpOnly`, `Secure` (production), `SameSite=Lax` cookie (`cellhub_session`).
3. **Database Token Hashing**: Raw session tokens are **never** stored in PostgreSQL. The database only stores an HMAC-SHA256 keyed digest using a dedicated server secret.
4. **Redis Ephemeral Fast-Path**: Active sessions are cached in Redis under `session:${tokenHash}` with matching TTLs for sub-millisecond validation.
5. **Sliding Idle Timeout with Fixed Absolute Cap**:
   - Idle limit: **30 minutes** of inactivity invalidates the session.
   - Absolute limit: **7 days** (or 30 days if remember-me is selected).
6. **Session Rotation**: Atomic rotation upon login, MFA verification, and privilege changes to eliminate session fixation vulnerabilities.
7. **Device & Session Management**:
   - `GET /api/v1/sessions`: List active devices, IP addresses, browsers, and last active timestamps.
   - `DELETE /api/v1/sessions/:id`: Revoke specific device.
   - `DELETE /api/v1/sessions`: Revoke all other devices (logout everywhere else).

### Defense-in-Depth & Privacy Rules
- **CSRF Protection**: Double-submit CSRF cookies (`cellhub_csrf`) combined with `x-csrf-token` header validation on all state-changing HTTP verbs (POST, PATCH, DELETE).
- **Personal Journal Secrecy**: Enforced at the service layer: A user can never read, modify, or delete another user's journal entry.
- **Anonymous Prayer Privacy**: When an author marks a prayer request as anonymous, their identity, username, and church are completely sanitized from all public responses.
- **Conversation Isolation**: Real-time WebSocket room joins and message fetch APIs require verified database participant membership.

---

## 3. Project Directory Structure

```text
cellhub-api/
├── prisma/
│   ├── schema.prisma           # 38 Normalized PostgreSQL models
│   └── seed.ts                 # Full database seeder with demo communities, cells, roles
├── src/
│   ├── main.ts                 # Fastify bootstrap, security headers, CORS, Swagger
│   ├── app.module.ts           # Root dependency injection container
│   ├── config/                 # Typed environment validation with class-validator
│   ├── common/
│   │   ├── decorators/         # @CurrentUser, @CurrentSession, @Roles, @Public
│   │   ├── filters/            # GlobalExceptionFilter (sanitized error responses)
│   │   ├── guards/             # SessionAuthGuard, RolesGuard, CsrfGuard
│   │   ├── interceptors/       # TransformInterceptor, LoggingInterceptor
│   │   └── utilities/          # CryptoUtil (Argon2id, HMAC, AES-256-GCM)
│   ├── infrastructure/
│   │   ├── database/           # PrismaService with connection lifecycle
│   │   └── redis/              # RedisService (Sessions, rate limits)
│   ├── modules/
│   │   ├── auth/               # Register, Login, Email Verify, Password Reset, MFA
│   │   ├── sessions/           # Active device management, session rotation
│   │   ├── users/              # Profiles, follows, user blocking
│   │   ├── posts/              # Feed, scripture posts, comments, reactions, bookmarks
│   │   ├── prayer/             # Prayer wall, anonymous requests, prayer partners
│   │   ├── communities/        # Faith communities, member roles, announcements
│   │   ├── cells/              # Youth small groups, meetings, attendance tracking
│   │   ├── messaging/          # Direct & group chats, WebSocket gateway
│   │   ├── events/             # Fellowship gatherings, RSVPs
│   │   ├── growth/             # Daily devotionals, Bible reader, private journals
│   │   ├── notifications/      # Notifications, preferences
│   │   ├── media/              # Pre-signed S3 uploads, file validation
│   │   ├── search/             # Global search across posts, cells, believers
│   │   ├── moderation/         # Content reporting, moderator actions, audit logs
│   │   └── health/             # /health, /health/live, /health/ready
│   └── shared/                 # Roles enum, permissions matrix, API response types
├── test/
│   ├── unit/                   # Password hashing, crypto, RBAC guards
│   └── security/               # Privacy rules, session hijacking & fixation tests
├── Dockerfile                  # Production multi-stage Alpine build
├── docker-compose.yml          # Postgres 16 + Redis 7 + MinIO + NestJS
└── .env.example                # Sample environment configuration
```

---

## 4. Local Quickstart

### Prerequisites
- Node.js v20+ or v24
- Docker & Docker Compose

### 1. Launch Infrastructure
```bash
docker compose up -d postgres redis minio
```

### 2. Configure Environment
```bash
cp .env.example .env
```

### 3. Install Dependencies & Generate Prisma Client
```bash
npm install
npx prisma generate
```

### 4. Apply Database Migrations & Seed Data
```bash
npx prisma migrate dev --name init
npm run prisma:seed
```

### 5. Start Development Server
```bash
npm run start:dev
```
The API is now running at `http://localhost:3000/api/v1`.
Interactive Swagger UI: `http://localhost:3000/api/docs`.

---

## 5. Seeded Demo Accounts

All seeded accounts use password: `CellHub@Pass2026!`

| Email | Username | Role | Notes |
|---|---|---|---|
| `admin@cellhub.org` | `cellhub_admin` | `SUPER_ADMIN` | Platform administration & audit |
| `peter.gatitu@cellhub.org` | `gatitudev` | `ADMIN` | Lead developer & cell host |
| `jordan.kimani@cellhub.org` | `jordank` | `CELL_LEADER` | Nairobi Young Professionals leader |
| `grace.wanjiku@cellhub.org` | `gracew` | `COMMUNITY_LEADER` | Upper Room Fellowship leader |
| `david.otieno@cellhub.org` | `davido` | `USER` | Active university member |

---

## 6. Running Tests

```bash
# Run all unit and security verification tests
npm test

# Run security and privacy isolation tests specifically
npm run test:security
```

---

## 7. Database Backup & Disaster Recovery

### Creating a Database Backup
```bash
docker exec -t cellhub_postgres pg_dump -U cellhub_user -d cellhub_db -F c -b -v -f /var/lib/postgresql/data/cellhub_backup_$(date +%Y%m%d_%H%M%S).dump
```

### Restoring Database from Backup
```bash
docker exec -t cellhub_postgres pg_restore -U cellhub_user -d cellhub_db -v -c /var/lib/postgresql/data/cellhub_backup_YYYYMMDD_HHMMSS.dump
```
