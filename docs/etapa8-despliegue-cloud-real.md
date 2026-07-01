# Etapa 8 - Despliegue cloud real

## Objetivo

Pasar el proyecto desde el entorno local a una arquitectura desplegable en Internet, con dominios HTTPS, base de datos administrada, secrets fuera del codigo y n8n publicado con webhook real.

## Arquitectura recomendada

| Componente | Opcion principal | Alternativas |
| --- | --- | --- |
| Frontend React | Vercel | Netlify, VPS con Docker |
| Backend Express | Render | Railway, Fly.io, VPS con Docker |
| PostgreSQL | Supabase | Neon, Railway Postgres |
| n8n | VPS Docker + Traefik | n8n Cloud, Railway |
| HTTPS | Plataforma cloud o Traefik | Cloudflare, Nginx |

Flujo productivo:

```text
Telegram -> n8n HTTPS -> Backend HTTPS -> PostgreSQL administrado
Frontend HTTPS -> Backend HTTPS
```

## Archivos agregados

| Archivo | Uso |
| --- | --- |
| `.env.production.example` | Checklist de variables seguras para cloud |
| `render.yaml` | Blueprint para desplegar el backend en Render |
| `railway.json` | Configuracion de backend para Railway |
| `fly.toml` | Configuracion de backend para Fly.io |
| `Dockerfile.backend.cloud` | Imagen de backend para deploy Docker desde la raiz del repo |
| `frontend/vercel.json` | Deploy SPA en Vercel |
| `frontend/netlify.toml` | Deploy SPA en Netlify |
| `docker-compose.cloud.yml` | Deploy completo en VPS con Traefik + HTTPS |

## Backend en Render

1. Crear una base PostgreSQL en Supabase, Neon o Railway.
2. Ejecutar las migraciones:

```bash
cd backend
DATABASE_URL="postgresql://USER:PASSWORD@HOST:5432/DATABASE?sslmode=require" npm run db:push
DATABASE_URL="postgresql://USER:PASSWORD@HOST:5432/DATABASE?sslmode=require" npm run db:seed
```

3. Conectar el repositorio en Render usando `render.yaml`.
4. Cargar como secrets:

```text
DATABASE_URL
JWT_SECRET
N8N_API_KEY
CORS_ORIGIN
ADMIN_EMAIL
ADMIN_PASSWORD
```

5. Verificar `https://api.tu-dominio.com/health`.

## Frontend en Vercel o Netlify

Configurar el proyecto con root directory `frontend` y agregar:

```text
VITE_API_URL=https://api.tu-dominio.com
```

Despues de publicar, agregar el dominio final del frontend en el backend:

```text
CORS_ORIGIN=https://turnobot.tu-dominio.com
```

Si tambien se usa localhost durante pruebas, separar por coma:

```text
CORS_ORIGIN=http://localhost:5173,https://turnobot.tu-dominio.com
```

## n8n en VPS con Traefik

1. Apuntar DNS:

```text
A api.tu-dominio.com -> IP_DEL_VPS
A turnobot.tu-dominio.com -> IP_DEL_VPS
A n8n.tu-dominio.com -> IP_DEL_VPS
```

2. Crear `.env.production` desde `.env.production.example`.
3. Iniciar servicios:

```bash
docker compose --env-file .env.production -f docker-compose.cloud.yml up -d --build
```

4. Importar `n8n/workflows/turnobot-base-sql.json`.
5. Confirmar en n8n estas variables:

```text
BACKEND_URL=http://backend:3000
N8N_API_KEY=misma clave que el backend
WEBHOOK_URL=https://n8n.tu-dominio.com
```

## Secrets minimos

Generar valores largos:

```bash
openssl rand -base64 32
```

Usar valores distintos para:

```text
JWT_SECRET
N8N_API_KEY
N8N_ENCRYPTION_KEY
N8N_BASIC_AUTH_PASSWORD
ADMIN_PASSWORD
```

## Checklist de defensa

- Backend publicado con `/health` accesible por HTTPS.
- Frontend publicado y consumiendo `VITE_API_URL` cloud.
- PostgreSQL fuera del contenedor local.
- n8n con `WEBHOOK_URL` real, sin ngrok.
- Secrets configurados en el panel del proveedor, no escritos en el codigo.
- CORS limitado al dominio del frontend.
- Documentado el camino de deploy y rollback.
