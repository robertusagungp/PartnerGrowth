# Known Limitations & Pending Verifications

1. **Docker & Live PostgreSQL on Current Host**: Docker Desktop and local PostgreSQL are not installed on the current Windows development host; therefore, container startup (`docker compose up`), live DB integration tests, and Playwright E2E browser tests against a live DB have not been executed on this machine yet.
2. **Official Agency Rules**: Official Allianz commission tables, ALP product eligibility factors, and BE-to-BP promotion criteria are not verified; all financial/career modules operate in a clearly labeled configurable **Simulation Mode**.
3. **Additional UI Sub-Pages**: Backend APIs exist for Recruitment (`/api/recruitment`), Activities/Calendar (`/api/activities`), and Goals/Weekly Planner (`/api/goals`), while the primary UI currently highlights Overview, Bank Nama, Sales Pipeline, ALP & Komisi, Career Journey, AI Assistant, and My Network.
4. **External Integrations**: Google Calendar OAuth and external LLM provider calls are abstracted/stubbed (`AI_PROVIDER=disabled` by default) so the platform functions 100% deterministically offline.
