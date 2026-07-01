# ETAPA 5 — Service Layer Profesional

## Estructura del backend

```
routes/          → HTTP, auth, validación Zod
controllers/     → Request/response, orquestación fina
services/        → Lógica de negocio (planificación, turnos, etc.)
repositories/    → Acceso Prisma / PostgreSQL
middleware/      → auth, errorHandler global
```

## Implementado en este proyecto

| Capa | Archivos |
|------|----------|
| Controllers | `adminController`, `adminModulesController`, `planificacionController` |
| Services | `turnoService`, `planificacionService`, `feriadoService`, … |
| Repositories | `turnoRepository`, `horarioRepository`, `usuarioRepository`, … |
| Errores | `lib/errors.ts` + `middleware/errorHandler.ts` |

## Planificación (sin perder Etapa 5)

La lógica avanzada de turnos vive en **`planificacionService`** (feriados Argentina, preview, franjas). Los repositories solo persisten; no reemplazan ese servicio.

## Objetivos logrados

- Mejor mantenibilidad y testing futuro
- Menor acoplamiento route ↔ Prisma
- Errores JSON uniformes (`AppError`, `TurnoNoDisponibleError`, Zod)
- Preparación para CI/CD y tests de integración
