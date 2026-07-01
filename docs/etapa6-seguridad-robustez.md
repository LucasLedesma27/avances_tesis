# ETAPA 6 - Seguridad y Robustez

## Implementaciones realizadas

- Rate limiting global por IP con ventana y maximo configurables.
- Validaciones robustas con Zod y validadores explicitos para fechas, horas, IDs y configuracion.
- Manejo global de errores con respuestas normalizadas y codigos consistentes.
- Middleware de rutas no encontradas para evitar respuestas ambiguas.
- Logs estructurados en consola y archivo `backend/logs/backend.log`.
- Captura de errores no controlados del proceso Node.
- Validacion de negocio en backend para crear turnos: fecha valida, horario activo y duplicado.
- Scripts de backup para PostgreSQL en PowerShell y shell.

## Variables nuevas

| Variable | Uso | Valor sugerido |
|----------|-----|----------------|
| `RATE_LIMIT_WINDOW_MS` | Ventana del rate limit en milisegundos | `60000` |
| `RATE_LIMIT_MAX` | Requests permitidos por IP en la ventana | `120` |
| `JSON_BODY_LIMIT` | Limite del cuerpo JSON aceptado por Express | `1mb` |
| `LOG_DIR` | Carpeta donde el backend guarda logs | `logs` |
| `BACKUP_DIR` | Carpeta destino de respaldos locales | `backups` |

## Backups

Windows PowerShell:

```powershell
$env:DATABASE_URL="postgresql://USER:PASS@HOST:5432/DB"
.\scripts\backup-postgres.ps1
```

Linux/macOS:

```bash
DATABASE_URL="postgresql://USER:PASS@HOST:5432/DB" sh scripts/backup-postgres.sh
```

Para automatizarlo, programar el script con el Programador de tareas de Windows o con `cron` en Linux.

## Resultado

La API queda preparada para un despliegue mas realista: limita abuso, rechaza datos invalidos con 400, registra fallos, centraliza errores y mantiene la logica critica de reservas dentro del backend.
