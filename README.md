# Media Service

A multi-tenant media management service built with Node.js, TypeScript, Express, PostgreSQL (Drizzle ORM), and Redis.

## Overview

Media Service is a robust backend application designed to manage media files within a multi-tenant architecture. Each tenant is isolated and identified via subdomain, providing secure, permission-based access to media resources.

## Features

- **Multi-Tenant Architecture**: Tenants are extracted from subdomains (e.g., `tenant.example.com`)
- **Authentication & Authorization**: JWT-based authentication with RBAC (Role-Based Access Control)
- **Role-Based Permissions**: Three roles with granular permissions:
    - **Admin**: Full access to media and user management
    - **Editor**: Media upload, update, and read access
    - **Viewer**: Read-only media access
- **PostgreSQL with Drizzle ORM**: Type-safe database operations and migrations
- **Redis Caching**: Temporary data storage and tenant lookups
- **Security**: Helmet, CORS, rate limiting ready, secure password hashing (bcrypt)
- **Logging**: Structured logging with Pino
- **Validation**: Zod schema validation for requests
- **Binary Upload Support**: Raw binary uploads via multipart/form-data
- **Storage Adaptor**: Factory pattern with local storage; extensible for cloud providers (S3, etc.)
- **Testing**: Jest with Supertest for integration tests

## Tech Stack

| Layer      | Technology                  |
| ---------- | --------------------------- |
| Runtime    | Node.js (ES Modules)        |
| Language   | TypeScript                  |
| Framework  | Express 5                   |
| Database   | PostgreSQL                  |
| ORM        | Drizzle ORM                 |
| Cache      | Redis                       |
| Auth       | JWT (jsonwebtoken) + bcrypt |
| Validation | Zod                         |
| Logging    | Pino / Pino-HTTP            |
| Security   | Helmet, CORS, cookie-parser |
| Testing    | Jest, Supertest             |
| Dev Tools  | tsx, ESLint, Prettier       |

## Project Structure

```
src/
├── configs/           # Configuration files (DB, Redis, logger, permissions)
├── controllers/       # Request handlers (auth, users, admin, health)
├── db/
│   ├── schema.ts      # Drizzle schema definitions
│   └── migrations/    # Database migrations
├── middlewares/       # Express middlewares
│   ├── authMiddleware.ts      # JWT verification
│   ├── corsMiddleware.ts      # CORS configuration
│   ├── errorMiddleware.ts     # Error handling
│   ├── loggerMiddleware.ts    # Request logging
│   ├── permissionMiddleware.ts # RBAC enforcement
│   └── tenantMiddleware.ts    # Tenant resolution from subdomain
├── routes/            # API route definitions
├── services/          # Business logic layer
│   ├── authService.ts         # Authentication logic
│   ├── permissionService.ts   # Permission checks
│   ├── sessionService.ts      # Session management
│   ├── tenantService.ts       # Tenant operations
│   ├── tokenService.ts        # JWT token management
│   ├── userService.ts         # User management
│   └── mediaService.ts        # Media upload and streaming (factory pattern with local storage)
├── types/             # TypeScript type definitions
├── utils/             # Utility functions
├── validations/       # Zod validation schemas
├── index.ts           # Application entry point
└── serializers/       # Response serializers
```

## Getting Started

### Prerequisites

- Node.js >= 20
- PostgreSQL >= 14
- Redis >= 7
- pnpm >= 10

### Installation

```bash
# Clone the repository
git clone <repository-url>
cd nodejs-media-service

# Install dependencies
pnpm install

# Copy environment template
cp .env.example .env

# Configure environment variables (see Configuration)
# ...

# Generate database migrations
pnpm db:generate

# Run migrations
pnpm db:migrate

# Start development server
pnpm dev
```

### Environment Variables

Create a `.env` file based on `.env.example`:

```env
# Server
PORT=3000
NODE_ENV=development

# PostgreSQL
PG_HOST=localhost
PG_PORT=5432
PG_USER=postgres
PG_PASSWORD=postgres
PG_DB=media_service
PG_SSL=false

# Redis
REDIS_HOST=localhost
REDIS_PORT=6379
REDIS_PASSWORD=
REDIS_DB=0

# JWT
JWT_SECRET=your-super-secret-key
JWT_EXPIRES_IN=15m
JWT_REFRESH_EXPIRES_IN=7d

# Storage
STORAGE_PROVIDER=local
```

## Multi-Tenant Architecture

### Tenant Resolution

Tenants are identified by the **subdomain** of the incoming request:

| URL                         | Tenant SKU  |
| --------------------------- | ----------- |
| `acme.example.com`          | `acme`      |
| `www.acme.example.com`      | `acme`      |
| `tenant123.app.example.com` | `tenant123` |

The `tenantMiddleware` extracts the tenant SKU and:

1. Checks Redis cache first
2. Falls back to PostgreSQL if not in cache
3. Caches the tenant in Redis for 1 hour
4. Attaches tenant info to `req.tenant`

### Data Isolation

All data queries are scoped to the current tenant via the `tenantMemberSchema` join table, ensuring complete data isolation between tenants.

## API Endpoints

### Authentication (`/api/auth`)

| Method | Endpoint            | Description          | Auth Required |
| ------ | ------------------- | -------------------- | ------------- |
| POST   | `/api/auth/login`   | User login           | No            |
| POST   | `/api/auth/refresh` | Refresh access token | Yes (JWT)     |
| POST   | `/api/auth/logout`  | User logout          | Yes (JWT)     |

### Users (`/api/users`)

User-facing endpoints for the authenticated user to manage their own profile.

| Method | Endpoint        | Description        | Auth Required | Permissions         |
| ------ | --------------- | ------------------ | ------------- | ------------------- |
| GET    | `/api/users/me` | Get current user   | Yes (JWT)     | `users:read:self`   |
| PATCH  | `/api/users`    | Update own profile | Yes (JWT)     | `users:update:self` |

### Admin (`/api/admin`)

Admin-only endpoints for managing users within the tenant. Requires JWT authentication and appropriate permissions.

| Method | Endpoint                 | Description                                | Auth Required | Permissions       |
| ------ | ------------------------ | ------------------------------------------ | ------------- | ----------------- |
| GET    | `/api/admin/me`          | Get admin user info                        | Yes (JWT)     | `users:read:self` |
| GET    | `/api/admin/users`       | List all users in tenant                   | Yes (JWT)     | `users:read`      |
| GET    | `/api/admin/users/:slug` | Get specific user                          | Yes (JWT)     | `users:read`      |
| PATCH  | `/api/admin/users/:slug` | Update user (name, password, status, role) | Yes (JWT)     | `users:update`    |
| POST   | `/api/admin/users`       | Create new user                            | Yes (JWT)     | `users:create`    |
| DELETE | `/api/admin/users/:slug` | Delete user                                | Yes (JWT)     | `users:delete`    |

### Tenants (`/api/tenants`)

Admin-only endpoints for managing tenant organizations. Requires JWT authentication and appropriate permissions.

| Method | Endpoint           | Description             | Auth Required | Permissions        |
| ------ | ------------------ | ----------------------- | ------------- | ------------------ |
| GET    | `/api/tenants/me`  | Get current tenant info | Yes (JWT)     | `tenant:read:self` |
| GET    | `/api/tenants`     | List all tenants        | Yes (JWT)     | `tenant:read`      |
| POST   | `/api/tenants`     | Create new tenant       | Yes (JWT)     | `tenant:create`    |
| PATCH  | `/api/tenants/:id` | Update tenant           | Yes (JWT)     | `tenant:update`    |
| DELETE | `/api/tenants/:id` | Delete tenant           | Yes (JWT)     | `tenant:delete`    |

### Media (`/api/media`)

Endpoints for managing media files within a tenant.

| Method | Endpoint                  | Description             | Auth Required | Permissions    |
| ------ | ------------------------- | ----------------------- | ------------- | -------------- |
| GET    | `/api/media/files/*slug`  | Get a media file        | Yes (JWT)     | `media:read`   |
| POST   | `/api/media/upload/meta`  | Register media metadata | Yes (JWT)     | `media:upload` |
| POST   | `/api/media/upload/:slug` | Upload a media file     | Yes (JWT)     | `media:upload` |

`*slug` format: `<year>/<month>/<filename>`\
Example: `2024/01/my-photo.jpg`\
(Files are stored under `tenants/{sku}/{year}/{month}/` directory structure)

### Health Check

| Method | Endpoint      | Description          |
| ------ | ------------- | -------------------- |
| GET    | `/api/health` | Service health check |

## RBAC Permissions

### Media Permissions

| Permission     | Viewer | Editor | Admin |
| -------------- | ------ | ------ | ----- |
| `media:read`   | ✅     | ✅     | ✅    |
| `media:upload` | ❌     | ✅     | ✅    |
| `media:update` | ❌     | ✅     | ✅    |
| `media:delete` | ❌     | ❌     | ✅    |

### User Permissions

| Permission          | Viewer | Editor | Admin |
| ------------------- | ------ | ------ | ----- |
| `users:read`        | ❌     | ❌     | ✅    |
| `users:create`      | ❌     | ❌     | ✅    |
| `users:update`      | ❌     | ❌     | ✅    |
| `users:delete`      | ❌     | ❌     | ✅    |
| `users:read:self`   | ✅     | ✅     | ✅    |
| `users:update:self` | ✅     | ✅     | ✅    |

### Tenant Permissions

| Permission         | Viewer | Editor | Admin |
| ------------------ | ------ | ------ | ----- |
| `tenant:read`      | ❌     | ❌     | ✅    |
| `tenant:create`    | ❌     | ❌     | ✅    |
| `tenant:update`    | ❌     | ❌     | ✅    |
| `tenant:delete`    | ❌     | ❌     | ✅    |
| `tenant:read:self` | ✅     | ✅     | ✅    |

### Role Hierarchy

```
Admin  →  Editor  →  Viewer
  │         │         │
  └─────────┴─────────┘
  (inherits all lower role permissions)
```

## Database Schema

### Core Tables

- **users**: User accounts (global, not tenant-specific)
- **tenants**: Tenant organizations
- **tenants_members**: Join table linking users to tenants with roles
- **media**: Media files stored per tenant

```sql
-- Users table
CREATE TABLE users (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    password TEXT NOT NULL,
    username VARCHAR(255) UNIQUE NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Tenants table
CREATE TABLE tenants (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    sku VARCHAR(255) UNIQUE NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Tenant Members (join table with role)
CREATE TABLE tenants_members (
    id SERIAL PRIMARY KEY,
    user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
    tenant_id INTEGER REFERENCES tenants(id) ON DELETE CASCADE,
    role member_role NOT NULL DEFAULT 'viewer',
    status member_status NOT NULL DEFAULT 'pending',
    UNIQUE(user_id, tenant_id)
);

-- Media files
CREATE TABLE media (
    id SERIAL PRIMARY KEY,
    filename VARCHAR(255) NOT NULL,
    storage_uri VARCHAR(255) NOT NULL,
    mime_type VARCHAR(255) NOT NULL,
    size INTEGER NOT NULL,
    user_id INTEGER REFERENCES users(id) ON DELETE CASCADE NOT NULL,
    tenant_id INTEGER REFERENCES tenants(id) ON DELETE CASCADE NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);
```

## Development

### Available Scripts

```bash
# Development with hot reload
pnpm dev

# Type checking
pnpm typecheck

# Build for production
pnpm build

# Run tests
pnpm test

# Watch tests
pnpm test:watch

# Test coverage
pnpm test:coverage

# Database operations
pnpm db:generate    # Generate migrations from schema
pnpm db:migrate     # Apply pending migrations
pnpm data:migrate <path to file>   # Run data migration scripts
```

### Code Style

- ESLint + Prettier configured
- Strict TypeScript mode enabled
- Run `pnpm typecheck` before committing

## Docker Deployment

### Docker Compose

```bash
# Start all services (app, postgres, redis)
docker compose up -d

# View logs
docker compose logs -f app

# Stop services
docker compose down
```

### Dockerfile: TODO

Multi-stage build for production:

1. **Builder**: Installs dependencies, compiles TypeScript
2. **Runner**: Copies compiled output, runs as non-root user

## Testing

```bash
# Unit & integration tests
pnpm test

# With coverage report
pnpm test:coverage
```

Test structure:

- `tests/unit/` - Unit tests for services, utils
- `tests/integration/` - API integration tests with Supertest

## Security Considerations

- Passwords hashed with bcrypt (12 rounds)
- JWT tokens with short expiry (15min) + refresh tokens (7 days)
- Helmet for security headers
- CORS configured per environment
- Rate limiting (TODO: implement)
- Input validation with Zod
- SQL injection prevention via Drizzle ORM
- Tenant isolation at middleware level
- Binary upload validation: MIME type and size validation via `metaSchema` and `MAX_FILE_SIZE_BYTES` (50MB)
- Storage path isolation: files stored under `tenants/{sku}/{year}/{month}/` preventing path traversal
- Secure file streaming: `streamFile` endpoint serves files with correct `contentType` and tenant scoping
