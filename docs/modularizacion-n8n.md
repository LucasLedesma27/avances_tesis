# Modularización recomendada de n8n

## Objetivo

Evitar que el workflow principal crezca demasiado.

## Workflow principal

Responsabilidades:

- Telegram Trigger
- Router principal
- Derivación de acciones

## Subworkflows

### wf-crear-turno

- interpretación de fecha
- validación de hora
- reserva
- historial

### wf-cancelar-turno

- listado de turnos
- cancelación
- actualización de estado

### wf-mis-turnos

- consulta de turnos activos

### wf-recordatorios

- cron scheduler
- búsqueda de turnos próximos
- envío de mensajes

## Beneficios

- mantenimiento más simple
- debugging más rápido
- reutilización
- defensa académica más profesional
