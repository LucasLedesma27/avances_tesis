# Roadmap – TurnoBot (tesis)

## Hecho

- [x] Workflow **TurnoBot - Base SQL** en el repo
- [x] Schema PostgreSQL alineado al workflow
- [x] Backend API con endpoints equivalentes a cada nodo `PG - *`
- [x] Panel admin (login, dashboard, turnos, horarios, usuarios)
- [x] Docker Compose
- [x] **Etapa 3:** workflow principal migrado a HTTP → `/api/bot` ([detalle](etapa3-completada.md))
- [x] **Etapa 4:** dashboard con gráficos Recharts ([detalle](etapa4-completada.md))
- [x] **Planificación automática:** feriados AR, preview, n8n validación ([detalle](planificacion-turnos.md))
- [x] **Etapa 5:** controllers + repositories + errorHandler ([detalle](etapa5-service-layer.md))

## Pendiente

- [ ] Conectar Supabase (misma estructura que `database/schema.sql`)
- [ ] Migrar workflow **recordatorios-turnos** a API (opcional)
- [ ] Diagramas en `docs/diagramas/` (arquitectura, DER, infra)
- [ ] Deploy Vercel + Render + capturas para defensa

## No hacer

Microservicios, Kubernetes, IA/NLP avanzado. El valor está en **estados conversacionales + persistencia + modularidad**.
