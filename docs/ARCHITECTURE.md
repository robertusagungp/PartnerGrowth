# PartnerGrowth OS — System Architecture

## 1. Architecture Pattern

PartnerGrowth OS uses a **Modular Monolith** built on Next.js App Router + TypeScript (strict mode) + PostgreSQL + Prisma ORM.

### Why Modular Monolith?
- Zero distributed systems overhead (no microservices, message brokers, or Kubernetes).
- Single deployable unit compatible with both **Docker Compose** (local development) and **Vercel + NeonDB** (serverless production).
- Strict separation between **UI Components**, **API Route Handlers / Server Actions**, **Domain Services**, **Deterministic Calculation Engines**, and **Prisma Repositories**.

## 2. Repository Structure

```text
partnergrowth-os/
  src/
    app/                  # Next.js App Router pages, layouts, API routes
      (auth)/             # Login, Register, Invite acceptance
      (workspace)/        # My Workspace & My Network routes
      api/                # RESTful JSON endpoints + /api/health
    components/           # UI components (shadcn/ui, layouts, charts, forms)
    features/             # Feature-specific UI & hooks (bank-nama, sales, recruitment, etc.)
    domain/               # Types, enums, state machine definitions, constants
    calculations/         # Pure deterministic financial, scoring, career, KPI engines
    services/             # Server-side business logic & authorization enforcement
    repositories/         # Scoped Prisma data-access layer (always tenant/owner-scoped)
    validation/           # Zod schemas for API, forms, and Excel import
    lib/                  # Auth, DB client, formatters (IDR/Asia-Jakarta), i18n, logger
  prisma/
    schema.prisma         # Normalized PostgreSQL schema (UUIDs, Decimal(18,2))
    migrations/           # Versioned SQL migrations
    seed.ts               # Clearly labeled synthetic demo seed
  tests/
    unit/                 # Vitest calculation & validation tests
    integration/          # Service, DB, and cross-user isolation tests
    e2e/                  # Playwright end-to-end tests
  docs/                   # Living architecture, security, rules, and audit docs
  Dockerfile              # Multi-stage production & dev-compatible Dockerfile
  compose.yaml            # Local PostgreSQL + Next.js container orchestration
```

## 3. Core Architectural Principles

1. **Server-Side Ownership & Authorization**: Every repository query takes `actorUserId` and enforces `ownerId = actorUserId` (or verified network authorization) at the database query level.
2. **Deterministic Calculations**: All scoring, ALP annualization, expected ALP, commission simulation, career progress, and reverse-funnel math live in `src/calculations/` as pure functions using exact decimal arithmetic (`decimal.js`) — never duplicated in UI or AI prompts.
3. **Vercel + NeonDB Compatibility**:
   - Stateless HTTP handlers; database-backed sessions (`Auth.js` / signed HTTP-only JWT/DB session).
   - No local filesystem persistence for uploads (Excel imports processed in-memory/streamed and temporary buffers discarded immediately).
   - Pooled `DATABASE_URL` for runtime + `DIRECT_URL` for Prisma migrations.
4. **AI Safety & Provider Abstraction**:
   - Provider-agnostic AI service (`OpenAI` / `Gemini` / `Disabled` fallback).
   - Tool-calling only through `src/services/ai-tools.ts`, which re-runs full authorization checks and deterministic calculations.
