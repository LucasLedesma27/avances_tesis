# Correcciones académicas implementadas

## Observaciones recibidas

- Falta de análisis del algoritmo de turnos
- No se contemplaban feriados ni fines de semana
- Poca explicación de generación automática y frecuencia
- Arquitectura backend poco estructurada

## Correcciones aplicadas (código real)

### 1. Motor de planificación (`planificacionService`)

- Generación de franjas desde `hora_inicio`, `hora_fin`, `duracion_turno`
- Exclusión de sábados/domingos (`trabaja_sabado`, `trabaja_domingo`)
- Tabla **`feriados`** + sincronización feriados nacionales Argentina
- Vista previa y aplicación de horarios desde el panel **Planificación**

### 2. Integración n8n

- `GET /api/bot/fechas/validar`
- `GET /api/bot/turnos/disponibles`
- Nodos en workflow: *API - Validar Fecha Laborable*, *Fecha No Laborable*, *Horarios Disponibles*

### 3. Etapa 5 — capas

- Controllers + Repositories + `errorHandler` global
- Ver `docs/etapa5-service-layer.md`

### 4. Documentación

- `docs/analisis-algoritmo-turnos.md` — análisis para defensa
- `docs/planificacion-turnos.md` — API y migración DB
- `docs/guion-video-demo.md` — demo de tesis

## Resultado

Reglas de negocio centralizadas en el backend, panel de planificación, bot con validaciones y arquitectura en capas defendible ante el tribunal.
