# TurnoBot: migrar nodos Postgres → Backend API

Workflow de referencia: **`n8n/workflows/turnobot-base-sql.json`**  
Nombre en n8n: *TurnoBot - Base SQL*

Hoy el flujo es:

```
Telegram → n8n → PostgreSQL (directo)
```

Objetivo académico:

```
Telegram → n8n → Backend API → PostgreSQL
                      ↑
              Frontend Admin
```

El bot **no se rehace**: se mantienen nodos de Telegram, `Normalizar Entrada`, `Interpretar Fecha`, `Validar Hora` y los `If`. Solo se reemplazan los nodos `PG - *`.

## Configuración HTTP en n8n

- **Base URL (Docker):** `http://backend:3000`
- **Base URL (local):** `http://localhost:3000`
- **Header en cada request:** `x-n8n-api-key: {{ $env.N8N_API_KEY }}`
- **Content-Type:** `application/json`

## Tabla de equivalencias (nodo PG → endpoint)

| Nodo n8n | Método | Endpoint |
|----------|--------|----------|
| PG - Crear o Actualizar Usuario | POST | `/api/bot/usuarios/upsert` |
| PG - Leer Usuario Final | GET | `/api/bot/usuarios/{{telegram_id}}` |
| PG - Iniciar Flujo Turno | PATCH | `/api/bot/usuarios/{{telegram_id}}/iniciar-turno` |
| PG - Guardar Fecha Temp | PATCH | `/api/bot/usuarios/{{telegram_id}}/fecha-temp` |
| PG - Guardar Hora Temp | PATCH | `/api/bot/usuarios/{{telegram_id}}/hora-temp` |
| PG - Validar Horario | GET | `/api/bot/horarios/validar?hora=09:00` |
| PG - Validar Duplicado | GET | `/api/bot/turnos/duplicado?fecha=&hora=` |
| PG - Crear Turno | POST | `/api/bot/turnos` |
| PG - Resetear Usuario / Cancelar Flujo | PATCH | `/api/bot/usuarios/{{telegram_id}}/reset` |
| PG - Mis turnos | GET | `/api/bot/turnos/mis-turnos/{{telegram_id}}` |
| PG - Historial * | POST | `/api/bot/historial` |

## Ejemplos de body

**Upsert usuario** (tras Normalizar Entrada):

```json
{
  "telegramId": "={{ $('Normalizar Entrada').item.json.telegram_id }}",
  "nombre": "={{ $('Normalizar Entrada').item.json.nombre }}"
}
```

**Guardar fecha temporal:**

```json
{
  "fecha": "={{ $('Interpretar Fecha').item.json.fecha_parseada }}"
}
```

**Crear turno:**

```json
{
  "usuarioId": "={{ $('PG - Leer Usuario Final').item.json.id }}",
  "fecha": "={{ $('PG - Leer Usuario Final').item.json.fecha_temp }}",
  "hora": "={{ $('Validar Hora').item.json.hora_parseada }}",
  "observaciones": null
}
```

**Historial:**

```json
{
  "telegramId": "={{ $('Normalizar Entrada').item.json.telegram_id }}",
  "evento": "inicio_reserva",
  "detalle": "El usuario inició el flujo de reserva"
}
```

## Estados del usuario (`usuarios.estado`)

| Estado | Significado |
|--------|-------------|
| `idle` | Sin flujo activo |
| `esperando_fecha` | Tras escribir "turno" |
| `esperando_hora` | Tras elegir fecha válida |

Campos temporales: `fecha_temp`, `hora_temp`.

## Fases de migración

1. ~~Workflow con Postgres~~ — Hecho en etapas 1–2.
2. ~~Migración gradual~~ — **Completada (Etapa 3):** los 15 nodos `PG - *` del workflow principal son HTTP Request.
3. **Operativo** – En n8n: configurar `BACKEND_URL` y `N8N_API_KEY`; no usar credencial Postgres en TurnoBot.

Exportar siempre el JSON actualizado a `n8n/workflows/turnobot-base-sql.json`.

Para reconvertir un export antiguo con Postgres: `node scripts/migrate-workflow-to-api.mjs`
