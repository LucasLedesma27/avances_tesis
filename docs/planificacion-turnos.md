# Planificación automática de turnos

## Problema abordado

La gestión manual de horarios y turnos no contemplaba feriados, fines de semana ni reglas de frecuencia. Se incorporó un **motor de planificación** en el backend.

## Algoritmo

1. **Franjas horarias**: se generan desde `hora_inicio`, `hora_fin` y `duracion_turno` (config en DB).
2. **Días laborables**: se excluyen sábado/domingo según `trabaja_sabado` y `trabaja_domingo`.
3. **Feriados**: tabla `feriados` con sincronización de feriados nacionales de Argentina (fijos, móviles y trasladables).
4. **Frecuencia** (`frecuencia_agenda`): en la vista previa del calendario — `diaria`, `semanal` o `quincenal`.
5. **Validación al reservar**: el bot y `POST /turnos` rechazan fechas/horas inválidas.

## API nueva

| Endpoint | Uso |
|----------|-----|
| `GET /api/admin/planificacion/config` | Parámetros actuales |
| `GET /api/admin/planificacion/preview` | Vista previa del calendario |
| `POST /api/admin/planificacion/aplicar` | Persiste franjas en `horarios` |
| `GET /api/admin/feriados?year=` | Lista feriados |
| `POST /api/admin/feriados/sincronizar` | Carga feriados AR del año |
| `GET /api/bot/fechas/validar?fecha=` | n8n: validar día |
| `GET /api/bot/turnos/disponibles?fecha=` | n8n: slots libres |

## Panel admin

Ruta **Planificación** en el frontend: vista previa, resumen y sincronización de feriados.

## Migración DB (pgAdmin)

1. En pgAdmin: base **turnos** → Query Tool.
2. Ejecutar `database/migrate-planificacion.sql`.
3. Opcional: `cd backend` → `npm run db:seed` (carga feriados completos y admin).

## n8n

El workflow `turnobot-base-sql.json` incluye:

- **API - Validar Fecha Laborable** → antes de guardar la fecha.
- **Fecha No Laborable** → mensaje Telegram con el motivo.
- **API - Horarios Disponibles** → lista horarios libres al pedir la hora.

Reimportar el workflow en n8n o sustituir el existente y **activar** de nuevo.

## Prueba completa desde cero

Ver **`docs/inicio-desde-cero.md`** (pgAdmin, backend, panel, n8n, Telegram).
