# Roadmap – TurnoBot (tesis)

## Etapas completadas

| Etapa | Contenido | Doc |
|-------|-----------|-----|
| 1–2 | Bot n8n + PostgreSQL | `etapa1-completada.md`, `etapa2-completada.md` |
| 3 | Migración workflow → API REST | `etapa3-completada.md` |
| 4 | Dashboard analítico (Recharts) | `etapa4-completada.md` |
| 5 | Controllers + repositories + errorHandler | `etapa5-service-layer.md` |
| — | **Planificación automática** (feriados AR, preview, bot) | `planificacion-turnos.md` |
| 6 | Seguridad: rate limit, logs, validación Zod, CORS | `etapa6-seguridad-robustez.md` |
| 7 | Observabilidad + panel Actividad | `etapa7-observabilidad-monitoreo.md` |
| 8 | Deploy cloud (Traefik, Vercel, Railway) | `etapa8-despliegue-cloud-real.md` |
| 9 | CI/CD GitHub Actions + deploy hooks | `etapa9-ci-cd.md` |

## Funcionalidades de negocio

- Reserva por Telegram con validación de feriados, fines de semana y horarios libres
- Cancelación de turno reservado: **`cancelar turno`** (Telegram) o panel admin
- Recordatorios automáticos vía workflow n8n + API (`recordatorios-turnos.json`)
- Planificación mensual, sincronización feriados Argentina, franjas horarias

## Pendiente operativo (deploy real)

- [ ] Ejecutar deploy en proveedor (Render / Railway / Vercel + VPS)
- [ ] Cargar secrets en GitHub Actions y en el panel del proveedor
- [ ] Capturas de pantalla para defensa
- [ ] Diagramas en `docs/diagramas/` (opcional)

## No hacer

Microservicios, Kubernetes, IA/NLP avanzado. El valor está en **estados conversacionales + persistencia + modularidad + operación profesional**.
