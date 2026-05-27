# ETAPA 4 — Dashboard y analítica

## Objetivo

Convertir el panel administrativo en una herramienta de gestión con métricas visuales para la defensa de tesis.

## Implementaciones

### Backend

- Nuevo servicio `backend/src/services/analyticsService.ts`:
  - Turnos por día (últimos 7 días)
  - Horarios más usados (top 8 franjas)
  - Cancelaciones por día
  - Actividad mensual (6 meses: reservados vs cancelados)
  - Usuarios nuevos en la última semana
  - Tasa de cancelación global
- Endpoint `GET /api/admin/dashboard` ampliado: incluye `charts` junto a las métricas ya existentes (`turnosSemana`, `proximosTurnos`, etc.).

### Frontend

- Componentes de gráficos con **Recharts** (`frontend/src/components/dashboard/DashboardCharts.tsx`):
  - Barras: turnos por día, horarios pico, actividad mensual
  - Línea: cancelaciones
- `DashboardPage.tsx` renovado:
  - 6 tarjetas KPI
  - 4 gráficos
  - Lista de próximos turnos
  - Resumen operativo
  - Auditoría reciente (se mantiene)

## Cómo verlo

1. `docker compose up --build` (o backend + frontend en local).
2. Panel: http://localhost:5173 — login admin.
3. Página **Dashboard**: requiere datos en DB (`database/seed.sql` o reservas vía bot).

## Siguiente etapa sugerida

Etapa 5 — Service layer (controllers / repositories) o Etapa 6 — seguridad (rate limiting, validaciones).
