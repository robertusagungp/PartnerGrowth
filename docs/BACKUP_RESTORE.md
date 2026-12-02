# Database Backup & Restore Procedure

## Backup (Docker PostgreSQL)
```bash
mkdir -p backups
docker compose exec -T partnergrowth-db pg_dump -U partnergrowth -Fc partnergrowth_os > backups/partnergrowth_$(date +%Y%m%d_%H%M%S).dump
```

## Restore (Docker PostgreSQL)
```bash
docker compose exec -T partnergrowth-db pg_restore -U partnergrowth -d partnergrowth_os --clean --if-exists < backups/<backup_file>.dump
```

> **Note**: Never commit `backups/` or `.dump`/`.sql` files to Git.
