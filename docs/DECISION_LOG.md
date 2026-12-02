# PartnerGrowth OS — Decision Log & Risk Register

| ID | Date | Decision / Finding | Rationale | Impact |
|---|---|---|---|---|
| DEC-001 | 2026-12-02 | Create project in `partnergrowth-os/` subdirectory | Preserves existing `Learning Asuransi` git history and unrelated files (`PROFILE FH .pdf`) | Clean modular monolith workspace |
| DEC-002 | 2026-12-02 | Docker not installed on host; WSL1 unsupported | `docker` CLI and `psql` are absent on the current Windows host | Full `Dockerfile` & `compose.yaml` (ports `3210`, `55432:5432`) will be authored and validated structurally; unit tests run via Vitest, and container startup is documented for Docker-enabled hosts |
| DEC-003 | 2026-12-02 | Use `decimal.js` + PostgreSQL `Decimal(18,2)` | Prevents floating-point rounding drift in ALP, commission, and scoring calculations | Exact reproducibility |
| DEC-004 | 2026-12-02 | Separate `legacy-excel-v1` and `corrected-need-v1-draft` | `Circle_Map` Col N contains `#REF!`; must not silently mutate imported scores | Transparent auditability |
| DEC-005 | 2026-12-02 | Custom signed HTTP-only session + DB `Session` table (or Auth.js v5) | Supports immediate session revocation, Vercel stateless runtime, and strict RBAC | High security & portability |

## Risk Register
1. **Local DB Unavailable Without Docker**: Integration tests requiring live PostgreSQL cannot execute on this host until Docker Desktop or PostgreSQL / NeonDB `DATABASE_URL` is available. Mitigation: design pure calculation unit tests + repository/service unit tests with strict Prisma types, and provide `compose.yaml` + `npm run db:migrate` + `npm run db:seed` ready to run.
2. **Unverified Official Agency Rules**: Official Allianz ALP/commission/promotion rules are not provided. Mitigation: versioned rule tables + explicit `SIMULATION` badges across UI and AI responses.
