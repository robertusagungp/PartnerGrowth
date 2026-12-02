# Local Development Guide

## Prerequisites
- Docker Desktop (with Docker Compose v2) OR local PostgreSQL 16+
- Node.js 22+ / 24+ and npm 10+

## Ports
- Application: `3210` (configurable via `APP_PORT` in `.env`)
- PostgreSQL (localhost-only): `55432` -> container `5432` (configurable via `DB_PORT` in `.env`)

## Commands
- `npm run dev` — Run Next.js dev server on port 3210
- `npm run typecheck` — Run `tsc --noEmit`
- `npm test` — Run Vitest unit & isolation tests
- `npm run build` — Production build
- `npm run db:migrate` — Run Prisma migrations
- `npm run db:seed` — Seed synthetic demo data (never real contacts)
