# Análisis del algoritmo de planificación y asignación de turnos

## Objetivo

Generar y validar turnos respetando calendario laboral, feriados, franjas horarias y reservas existentes.

## Implementación en código

| Regla | Dónde |
|-------|--------|
| Franjas automáticas | `planificacionService.generarFranjasHorarias()` |
| Fines de semana | `esDiaSemanaPermitido()` + config |
| Feriados Argentina | `feriadosArgentina.ts` + tabla `feriados` |
| Frecuencia / horizonte | `frecuencia_agenda`, `meses_planificacion` |
| Slots ocupados | Cruce con `turnos` estado `reservado` |
| Validación al reservar | `validarSlotParaTurno()` en `crearTurno` |

## Flujo al reservar (Telegram)

1. Usuario envía fecha → n8n → `GET /api/bot/fechas/validar`
2. Si es laborable → guardar fecha temporal
3. `GET /api/bot/turnos/disponibles` → mostrar horas libres
4. Usuario envía hora → `POST /api/bot/turnos` → `validarSlotParaTurno` + anti-duplicado

## Variables de configuración (DB)

| Clave | Ejemplo | Efecto |
|-------|---------|--------|
| `hora_inicio` | 09:00 | Inicio de franjas |
| `hora_fin` | 18:00 | Fin de franjas |
| `duracion_turno` | 30 | Intervalo en minutos |
| `trabaja_sabado` | false | Bloquea sábados |
| `trabaja_domingo` | false | Bloquea domingos |
| `frecuencia_agenda` | diaria | Modo en vista previa |
| `meses_planificacion` | 3 | Horizonte del preview |

## Justificación académica

- **Fines de semana:** reduce carga operativa fuera de horario laboral.
- **Feriados:** cumplimiento de calendario nacional y menos cancelaciones.
- **Franjas por duración:** escalable (15/30/60 min) sin redeploy.
- **API centralizada:** mismo criterio para bot, panel y futuros clientes.

## Arquitectura (Etapa 5)

```
n8n → routes/bot → services/planificacionService → repositories + Prisma
Panel → routes/admin → controllers → services → repositories
```

Documentación operativa: `docs/planificacion-turnos.md`.
