# ETAPA 7 - Observabilidad y Monitoreo

## Implementaciones realizadas

- Servicio central de observabilidad en backend.
- Metricas en memoria de requests: total, errores, tasa de error, latencia promedio y latencia maxima.
- Registro de requests recientes alimentado por el middleware global.
- Lectura de logs centralizados desde `backend/logs/backend.log`.
- Health operativo de base de datos desde el panel administrativo.
- Endpoint para que n8n reporte workflows ejecutados o fallidos.
- Panel administrativo de actividad con uptime, base de datos, errores, latencia, requests recientes, workflows, eventos y logs.

## Endpoints nuevos

Panel administrativo:

```http
GET /api/admin/observabilidad
Authorization: Bearer <token>
```

n8n:

```http
POST /api/bot/observability/workflow-event
x-n8n-api-key: <N8N_API_KEY>
Content-Type: application/json
```

Body recomendado:

```json
{
  "workflow": "TurnoBot - API",
  "status": "success",
  "executionId": "123",
  "durationMs": 850,
  "message": "Workflow finalizado correctamente"
}
```

Para fallos:

```json
{
  "workflow": "TurnoBot - Recordatorios",
  "status": "failed",
  "executionId": "124",
  "message": "No se pudo enviar recordatorio"
}
```

## Panel

La nueva seccion `Actividad` del frontend muestra el estado operativo en tiempo casi real. Se refresca automaticamente cada 30 segundos.

## Resultado

El sistema ya permite entender su comportamiento en ejecucion: se pueden revisar errores, latencia, uptime, logs, actividad de usuarios y ejecuciones de workflows sin entrar manualmente al servidor o a n8n.
