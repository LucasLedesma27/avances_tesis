# ETAPA 3 — Migración real a API

## Objetivo

Desacoplar n8n de PostgreSQL: toda la lógica de persistencia pasa por el backend HTTP.

```
Antes:  Telegram → n8n → PostgreSQL
Ahora:  Telegram → n8n → Backend API → PostgreSQL
```

## Cambios realizados

### Backend (`/api/bot`)

- Respuestas en **snake_case** (`fecha_temp`, `telegram_id`, etc.) para compatibilidad 1:1 con el workflow.
- Formato de fechas `YYYY-MM-DD` y horas `HH:MM` en listados y entidades del bot.
- Módulo `backend/src/lib/botResponse.ts` con mappers dedicados.

### Workflow n8n (`n8n/workflows/turnobot-base-sql.json`)

Migrados **15 nodos** `PG - *` de Postgres a **HTTP Request**:

| Orden roadmap | Nodo | Endpoint |
|---------------|------|----------|
| 1 | PG - Validar Horario | `GET /api/bot/horarios/validar` |
| 2 | PG - Mis turnos | `GET /api/bot/turnos/mis-turnos/:telegramId` |
| 3 | PG - Historial * (4 nodos) | `POST /api/bot/historial` |
| 4 | PG - Crear/actualizar usuario, iniciar flujo, fecha/hora temp, leer usuario, reset, cancelar | `PATCH/POST/GET /api/bot/usuarios/...` |
| 5 | PG - Validar Duplicado, Crear Turno | `GET /api/bot/turnos/duplicado`, `POST /api/bot/turnos` |

- Header en cada request: `x-n8n-api-key` desde `$env.N8N_API_KEY`.
- Base URL: `$env.BACKEND_URL` (Docker: `http://backend:3000`).
- Nodo **Formatear Mis Turnos** actualizado para aceptar respuesta en array (API) o ítems múltiples.

### Script de migración

- `scripts/migrate-workflow-to-api.mjs` — reutilizable si se reimporta un workflow antiguo con nodos PG.

## Cómo activar en n8n

1. Variables en n8n (o en `docker-compose` para el servicio n8n):
   - `BACKEND_URL=http://backend:3000`
   - `N8N_API_KEY` = mismo valor que en el backend
2. Importar o reemplazar el workflow **TurnoBot - API (migrado)**.
3. **Desactivar** la credencial Postgres en este workflow (ya no se usa).
4. Probar: `turno`, fecha, hora, `mis turnos`, `cancelar`.

## Pendiente (fuera de esta etapa)

- Workflow **recordatorios-turnos.json** sigue con Postgres (cron independiente; migrar en iteración futura).
- Supabase en producción y deploy cloud (Etapas 8+).

## Resultado

El bot y el panel admin comparten la misma capa de negocio. Los cambios de reglas (horarios, duplicados, estados) se hacen una sola vez en el backend.
