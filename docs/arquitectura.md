# Arquitectura – TurnoBot

## Flujo conversacional (n8n)

```mermaid
flowchart LR
  TG[Telegram] --> N8N[n8n TurnoBot]
  N8N --> PG[(PostgreSQL)]
  N8N -. migración .-> API[Backend API]
  API --> PG
  WEB[Panel Admin] --> API
```

## Capas

| Capa | Responsabilidad |
|------|-----------------|
| Telegram | Interacción con el usuario |
| n8n | Orquestación, parseo fecha/hora, ramas por estado |
| Backend | Lógica transaccional centralizada (objetivo) |
| PostgreSQL | Usuarios, turnos, horarios, historial |
| Frontend | Administración y métricas |

### Backend (Etapa 5)

```
routes → controllers → services → repositories → Prisma → PostgreSQL
```

Servicios clave: `planificacionService` (calendario, feriados, franjas), `turnoService` (reservas). Ver `docs/etapa5-service-layer.md`.

## Modelo de datos (TurnoBot)

**usuarios** – `telegram_id`, `estado`, `fecha_temp`, `hora_temp`  
**turnos** – `usuario_id`, `fecha`, `hora`, `estado`, `observaciones` (único por fecha+hora)  
**horarios** – franjas habilitadas (`hora`, `activo`)  
**historial_eventos** – auditoría (`inicio_reserva`, `turno_creado`, etc.)

## Despliegue

Ver `README.md`. Desarrollo: Docker Compose. Producción: Supabase + Render + Vercel.
