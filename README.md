# TurnoBot – Sistema de gestión de turnos

Proyecto de **tesina / tesis** – Tecnicatura en Programación.

Bot de **Telegram** (*TurnoBot*) con flujo conversacional en **n8n**, persistencia en **PostgreSQL/Supabase** y **panel web administrativo**.

## Núcleo del sistema (ya implementado)

El workflow **`n8n/workflows/turnobot-base-sql.json`** incluye:

- Reserva por mensajes: `turno` → fecha → hora
- Estados: `idle`, `esperando_fecha`, `esperando_hora`
- Comandos: `cancelar`, `mis turnos`
- Validación de franjas (`horarios`), duplicados y `historial_eventos`

> **No rehacer el bot.** El workflow principal ya usa `n8n → API → Postgres` ([Etapa 3](docs/etapa3-completada.md)).

## Arquitectura

```
Frontend Admin (React)  ──►  Backend API (Express + Prisma)  ──►  PostgreSQL / Supabase
                                      ▲
Telegram  ──►  n8n (TurnoBot)  ──────┘
```

Documentación: [`docs/arquitectura.md`](docs/arquitectura.md) · [`docs/roadmap.md`](docs/roadmap.md) · [**Probar desde cero**](docs/inicio-desde-cero.md) · [**Presentación HTML**](docs/presentacion-turnobot.html) · Planificación: [`docs/planificacion-turnos.md`](docs/planificacion-turnos.md) · Etapa 5: [`docs/etapa5-service-layer.md`](docs/etapa5-service-layer.md) · Migración API: [`n8n/docs/migracion-api.md`](n8n/docs/migracion-api.md)

## Estructura

```
├── frontend/                 # Panel admin
├── backend/                  # API REST
├── database/schema.sql       # Mismo modelo que usa TurnoBot
├── n8n/workflows/turnobot-base-sql.json
└── docker-compose.yml
```

## Inicio rápido

```powershell
cd proyecto-automatizacion
copy .env.example .env
docker compose up --build
```

| Servicio | URL |
|----------|-----|
| n8n | http://localhost:5678 |
| API | http://localhost:3000/health |
| Panel | http://localhost:5173 |

### Importar TurnoBot en n8n

1. Workflows → Import → `n8n/workflows/turnobot-base-sql.json` (nombre: *TurnoBot - API (migrado)*)
2. Credencial **Telegram TurnoBot**
3. Variables de entorno en n8n: `BACKEND_URL=http://backend:3000`, `N8N_API_KEY` (igual que en `.env` del backend)
4. Activar workflow (no requiere credencial Postgres en este flujo)

### Base de datos

El `schema.sql` coincide con las queries del workflow. En Supabase: ejecutar `database/schema.sql` y `database/seed.sql`, o:

```powershell
cd backend
$env:DATABASE_URL="postgresql://USER:PASS@HOST:5432/postgres"
npm run db:push
npm run db:seed
```

Admin panel: `admin@tesis.local` / `admin123` (cambiar en `.env`).

## Comandos del bot (referencia)

| Mensaje | Acción |
|---------|--------|
| `turno` | Inicia reserva |
| fecha natural (`mañana`, `viernes`, `12/03`…) | Paso fecha |
| `09:00`, `14:30`… | Paso hora |
| `mis turnos` | Lista reservas |
| `cancelar` | Aborta flujo actual |

## API (fase migración)

Ver tabla completa en [`n8n/docs/migracion-api.md`](n8n/docs/migracion-api.md). Header: `x-n8n-api-key`.

## Despliegue sugerido

| Componente | Plataforma |
|--------------|------------|
| Frontend | Vercel |
| Backend | Render |
| DB | Supabase |
| n8n | n8n Cloud |
| Repo | GitHub |

## Equipo

1. `git pull` → `docker compose up`
2. Editar en n8n → exportar a `turnobot-base-sql.json` → commit
