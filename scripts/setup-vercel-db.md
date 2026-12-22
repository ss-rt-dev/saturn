# Richtige Pooled DB-URL auf Vercel setzen

## Manuell (Dashboard)

1. Neon Console → dein Project → **Connection string**
2. **Pooled connection** wählen (Host enthält `-pooler`)
3. User sollte `neondb_owner` sein (nicht `prisma_migration`)
4. Vercel → Project → **Settings → Environment Variables**
5. Setze / überschreibe:

| Name | Wert |
|------|------|
| `SATURN_POSTGRES_URL` | Pooler-URL |
| `SATURN_POSTGRES_PRISMA_URL` | dieselbe Pooler-URL |

6. `channel_binding=require` aus der URL entfernen (nur `sslmode=require` behalten)
7. UNPOOLED / NON_POOLING Vars optional löschen
8. **Redeploy**

## Per Script (CLI)

```bash
npx vercel login
cd /path/to/saturn
chmod +x scripts/setup-vercel-db.sh
./scripts/setup-vercel-db.sh 'postgresql://neondb_owner:PASS@ep-xxx-pooler.eu-central-1.aws.neon.tech/neondb?sslmode=require'
```

Dann:

```bash
npx vercel --prod
```
