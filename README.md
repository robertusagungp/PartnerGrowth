# PartnerGrowth OS

> **Grow Your Business. Build Your Network. Achieve Your Goals.**

PartnerGrowth OS is a multi-user Insurance Business Growth, Relationship Management, Partner Development, and Business Intelligence Platform built with Next.js App Router, TypeScript (strict), PostgreSQL, Prisma ORM, and Tailwind CSS.

> **Disclaimer**: PartnerGrowth OS is an independent business productivity platform and is **not** an official Allianz application. Unverified official agency rules (commission rates, ALP eligibility factors, BE-to-BP promotion thresholds) are implemented as configurable rule structures in **Simulation Mode**.

## Quick Start (Docker Compose)

1. Copy `.env.example` to `.env` and set a strong `AUTH_SECRET` and `POSTGRES_PASSWORD`.
2. Start PostgreSQL and the Next.js app:
   ```bash
   docker compose up --build -d
   docker compose ps
   ```
3. Run database migrations and synthetic demo seed:
   ```bash
   docker compose exec partnergrowth-app npx prisma migrate deploy
   docker compose exec partnergrowth-app npm run db:seed
   ```
4. Open [http://localhost:3210](http://localhost:3210).

> **Warning**: Never use `docker compose down -v` for routine restarts; `-v` deletes the persistent PostgreSQL volume.

## Documentation

- [Architecture](docs/ARCHITECTURE.md)
- [Database Schema](docs/DATABASE_SCHEMA.md)
- [Security Model](docs/SECURITY_MODEL.md)
- [Authorization Matrix](docs/AUTHORIZATION_MATRIX.md)
- [Excel Mapping](docs/EXCEL_MAPPING.md)
- [Excel Formula Audit](docs/EXCEL_FORMULA_AUDIT.md)
- [Business Rules](docs/BUSINESS_RULES.md)
- [Local Development](docs/LOCAL_DEVELOPMENT.md)
- [Vercel & NeonDB Deployment](docs/DEPLOYMENT_VERCEL_NEON.md)
- [Backup & Restore](docs/BACKUP_RESTORE.md)
- [Decision Log](docs/DECISION_LOG.md)
- [Known Limitations](docs/KNOWN_LIMITATIONS.md)
- [Implementation Status](docs/IMPLEMENTATION_STATUS.md)
