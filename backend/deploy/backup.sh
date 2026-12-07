#!/usr/bin/env sh
# Backup do banco de produção (rodar no servidor, a partir da raiz do repositório).
# Agende diariamente no cron:  0 3 * * *  cd /caminho/back && sh deploy/backup.sh
# Restaurar:  gunzip -c deploy/backups/ARQUIVO.sql.gz | docker compose -f deploy/compose.prod.yaml --env-file deploy/.env exec -T postgres psql -U "$POSTGRES_USER" -d "$POSTGRES_DB"
set -eu
cd "$(dirname "$0")"
. ./.env
mkdir -p backups
ARQUIVO="backups/locus-$(date +%Y%m%d-%H%M%S).sql.gz"
docker compose -f compose.prod.yaml --env-file .env exec -T postgres \
  pg_dump -U "$POSTGRES_USER" -d "$POSTGRES_DB" --no-owner | gzip > "$ARQUIVO"
# Mantém os últimos 14 backups
ls -1t backups/locus-*.sql.gz | tail -n +15 | xargs -r rm --
echo "Backup salvo em deploy/$ARQUIVO"
