# Deployment Guide — GitHub, Vercel & NeonDB

## 1. NeonDB Setup
1. Create a Neon project and separate **Preview/Dev** and **Production** branches.
2. Copy the **pooled** connection string to `DATABASE_URL` and the **direct** connection string to `DIRECT_URL`.
3. Apply reviewed Prisma migrations from a controlled environment:
   ```bash
   npx prisma migrate deploy
   ```
4. Never run `prisma migrate deploy` against Production from unreviewed Preview deployments.

## 2. Vercel Setup
1. Connect the GitHub repository (`partnergrowth-os/` as Root Directory).
2. Configure environment variables per environment (`Preview` vs `Production`):
   - `DATABASE_URL` (pooled Neon URL)
   - `DIRECT_URL` (direct Neon URL)
   - `AUTH_SECRET` (32+ char random secret)
   - `NEXT_PUBLIC_APP_URL`
   - `NEXT_PUBLIC_DEFAULT_TIMEZONE=Asia/Jakarta`
   - `AI_PROVIDER=disabled` (or configured provider)
3. Verify `/api/health` returns `{"status":"ok","database":"connected"}`.
