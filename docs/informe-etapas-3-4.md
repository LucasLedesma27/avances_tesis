# Informe de cambios — Etapas 3 y 4

**Proyecto:** Plataforma automatizada de gestión de turnos (tesis)  
**Alcance:** Migración real a API (Etapa 3) y dashboard analítico (Etapa 4)

---

## Resumen ejecutivo

| Etapa | Objetivo | Resultado |
|-------|----------|-----------|
| **3** | Desacoplar n8n de PostgreSQL | Bot y panel usan la misma API de negocio |
| **4** | Panel de gestión visual | Dashboard con KPIs y gráficos Recharts |

Arquitectura actual del flujo conversacional:

```
Telegram → n8n → Backend API (/api/bot) → PostgreSQL
                      ↑
              Frontend Admin (/api/admin)
```

---

# ETAPA 3 — Migración real a API

## Objetivo

Pasar de `n8n → PostgreSQL` a `n8n → HTTP → Backend → PostgreSQL`, migrando la lógica nodo por nodo sin rehacer el bot.

## Cambios en backend

### Archivos nuevos

| Archivo | Función |
|---------|---------|
| `backend/src/lib/botResponse.ts` | Mapea modelos Prisma a **snake_case** (`fecha_temp`, `telegram_id`) y formatea fechas `YYYY-MM-DD` y horas `HH:MM` para compatibilidad con el workflow |

### Archivos modificados

| Archivo | Cambio |
|---------|--------|
| `backend/src/routes/bot.ts` | Todos los endpoints `/api/bot/*` devuelven respuestas mapeadas con `botResponse` |

### Endpoints del bot (sin cambios de ruta, sí de contrato de salida)

| Nodo n8n (nombre conservado) | Método | Ruta |
|------------------------------|--------|------|
| PG - Crear o Actualizar Usuario | POST | `/api/bot/usuarios/upsert` |
| PG - Leer Usuario Final | GET | `/api/bot/usuarios/:telegramId` |
| PG - Iniciar Flujo Turno | PATCH | `/api/bot/usuarios/:telegramId/iniciar-turno` |
| PG - Guardar Fecha Temp | PATCH | `/api/bot/usuarios/:telegramId/fecha-temp` |
| PG - Guardar Hora Temp | PATCH | `/api/bot/usuarios/:telegramId/hora-temp` |
| PG - Resetear Usuario / Cancelar Flujo | PATCH | `/api/bot/usuarios/:telegramId/reset` |
| PG - Validar Horario | GET | `/api/bot/horarios/validar?hora=` |
| PG - Validar Duplicado | GET | `/api/bot/turnos/duplicado?fecha=&hora=` |
| PG - Crear Turno | POST | `/api/bot/turnos` |
| PG - Mis turnos | GET | `/api/bot/turnos/mis-turnos/:telegramId` |
| PG - Historial * (4 nodos) | POST | `/api/bot/historial` |

Autenticación n8n: header `x-n8n-api-key` (variable `N8N_API_KEY`).

## Cambios en n8n

| Archivo | Cambio |
|---------|--------|
| `n8n/workflows/turnobot-base-sql.json` | **15 nodos** Postgres → **HTTP Request**; nombre del workflow: *TurnoBot - API (migrado)* |
| Nodo **Formatear Mis Turnos** | Soporta respuesta API en array o múltiples ítems |
| `n8n/docs/migracion-api.md` | Estado: migración del flujo principal completada |
| `scripts/migrate-workflow-to-api.mjs` | Script para reconverter un export antiguo con nodos PG |

Variables requeridas en n8n:

- `BACKEND_URL` — ej. `http://backend:3000` (Docker)
- `N8N_API_KEY` — igual que en el backend

**Ya no se usa credencial Postgres** en el workflow principal del bot.

## Cambios en documentación / infra

| Archivo | Cambio |
|---------|--------|
| `docs/etapa3-completada.md` | Guía de la etapa 3 |
| `docs/roadmap.md` | Etapa 3 marcada como hecha |
| `README.md` | Arquitectura actualizada; importación n8n sin Postgres |

## Pendiente (Etapa 3)

- Workflow `recordatorios-turnos.json` sigue con Postgres (cron independiente).

## Valor académico (Etapa 3)

- Arquitectura en capas y responsabilidades separadas
- API reutilizable por frontend y automatización
- Validaciones y reglas centralizadas en el backend
- Mantenibilidad: un solo lugar para cambiar horarios, duplicados y estados

---

# ETAPA 4 — Dashboard y analítica

## Objetivo

Ofrecer un panel de gestión con métricas visuales útiles para operación y defensa de tesis.

## Cambios en backend

### Archivos nuevos

| Archivo | Función |
|---------|---------|
| `backend/src/services/analyticsService.ts` | Agregaciones para gráficos: turnos/día, horarios pico, cancelaciones, actividad mensual, usuarios nuevos, tasa de cancelación |

### Archivos modificados

| Archivo | Cambio |
|---------|--------|
| `backend/src/routes/admin.ts` | `GET /api/admin/dashboard` devuelve `charts` + métricas existentes (`turnosHoy`, `turnosSemana`, `proximosTurnos`, etc.) |

### Datos que expone `charts`

| Serie | Descripción |
|-------|-------------|
| `turnosPorDia` | Reservas por día, últimos 7 días |
| `horariosPico` | Top 8 franjas horarias más reservadas |
| `cancelacionesPorDia` | Cancelados por día, últimos 7 días |
| `actividadMensual` | Reservados vs cancelados, últimos 6 meses |
| `usuariosNuevosSemana` | Usuarios Telegram registrados en 7 días |
| `tasaCancelacion` | % cancelados sobre total (reservados + cancelados) en ventana analizada |

## Cambios en frontend

### Archivos nuevos

| Archivo | Función |
|---------|---------|
| `frontend/src/components/dashboard/DashboardCharts.tsx` | Gráficos Recharts: barras (día, hora, mensual) y línea (cancelaciones) |

### Archivos modificados

| Archivo | Cambio |
|---------|--------|
| `frontend/src/pages/DashboardPage.tsx` | Dashboard completo: 6 KPIs, 4 gráficos, próximos turnos, resumen operativo, auditoría |

### Dependencias

- **Recharts** ya estaba en `package.json`; se integró en la UI.

## Cambios en documentación

| Archivo | Cambio |
|---------|--------|
| `docs/etapa4-completada.md` | Resumen técnico Etapa 4 |
| `docs/roadmap.md` | Etapa 4 marcada como hecha |
| `docs/informe-etapas-3-4.md` | Este informe |

## Valor académico (Etapa 4)

- Demanda y uso del sistema (turnos por día, horarios pico)
- Comportamiento (cancelaciones, tasa)
- Crecimiento (usuarios nuevos)
- Evolución temporal (actividad mensual)
- Presentación visual fuerte para defensa oral

---

## Cómo probar todo junto

```powershell
cd proyecto-automatizacion-ET2
copy .env.example .env
docker compose up --build
```

| Servicio | URL |
|----------|-----|
| Panel admin | http://localhost:5173 |
| API health | http://localhost:3000/health |
| n8n | http://localhost:5678 |

1. Login panel: `admin@tesis.local` / `admin123` (según `.env`).
2. **Dashboard:** ver KPIs y gráficos (convienen datos de seed o reservas por bot).
3. **Telegram:** importar workflow migrado, configurar `BACKEND_URL` y `N8N_API_KEY`, probar `turno`, `mis turnos`, `cancelar`.

---

## Próximas etapas (roadmap)

1. **Etapa 5** — Service layer (controllers / repositories)
2. **Etapa 6** — Seguridad (rate limiting, errores globales)
3. Migrar **recordatorios** a API
4. Deploy cloud y CI/CD (etapas 8–9)

---

## Conclusión

Las Etapas 3 y 4 consolidan el proyecto como **plataforma automatizada** con backend desacoplado y **capacidad analítica** en el panel admin. El bot deja de depender de SQL directo en n8n; el negocio vive en la API compartida con el frontend, alineado con el roadmap de la tesis.
