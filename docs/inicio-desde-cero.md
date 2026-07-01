# Probar el proyecto desde cero

Guía con **PostgreSQL en pgAdmin** (base `turnos`, usuario `tesis`).

## 1. Base de datos (pgAdmin)

1. Abrí pgAdmin → servidor → base **turnos** → **Query Tool**.

### Si ya tenés tablas (`usuarios`, `turnos`, etc.)

**No ejecutes `schema.sql`** — el error `relation "usuarios" already exists` es normal.

Solo ejecutá:

1. `database/migrate-planificacion.sql` (tabla `feriados` + config nueva)

Opcional si faltan horarios de ejemplo:

2. `database/seed.sql` (puede dar error en filas duplicadas; ignorá o usá solo el seed del backend)

### Si la base está vacía (primera vez)

Ejecutá en orden: `schema.sql` → `seed.sql` → `migrate-planificacion.sql`

### Verificación

En pgAdmin: **Schemas → public → Tables** — deben existir `usuarios`, `turnos`, `horarios`, **`feriados`**, `configuracion_sistema`, `admin_users`.

## 2. Variables de entorno

En la raíz del proyecto, archivo `.env`:

```env
DATABASE_URL=postgresql://tesis:tesis123@localhost:5432/turnos
N8N_API_KEY=clave-secreta-para-n8n
JWT_SECRET=cambiar-en-produccion
CORS_ORIGIN=http://localhost:5173
ADMIN_EMAIL=admin@tesis.local
ADMIN_PASSWORD=admin123
VITE_API_URL=http://localhost:3000
```

- Backend **sin Docker** (tu caso con pgAdmin): en `.env` de la raíz usá  
  `DATABASE_URL=postgresql://tesis:tesis123@localhost:5432/turnos`  
  (`host.docker.internal` solo sirve **dentro** de Docker).
- Los comandos `npm run db:push` y `db:seed` leen el `.env` de la **raíz** del repo (no hace falta copiarlo a `backend/`).

## 3. Backend

```powershell
cd backend
npm install
npx prisma generate
npm run db:push
npm run db:seed
npm run dev
```

Comprobá: http://localhost:3000/health → `{"status":"ok",...}`

## 4. Frontend

```powershell
cd frontend
npm install
npm run dev
```

http://localhost:5173 → `admin@tesis.local` / `admin123`

### Panel — checklist

| Paso | Menú | Acción |
|------|------|--------|
| 1 | Planificación | Sincronizar feriados |
| 2 | Planificación | Generar vista previa |
| 3 | Planificación | Aplicar franjas a horarios |
| 4 | Turnos | Ver turnos del día |
| 5 | Dashboard | Gráficos y auditoría |
| 6 | Actividad | Métricas, logs y workflows n8n |
| 7 | Telegram | `cancelar turno` cancela reserva; `recordatorios-turnos.json` opcional |

## 5. API bot (PowerShell)

```powershell
$key = "clave-secreta-para-n8n"
$h = @{ "x-n8n-api-key" = $key }

Invoke-RestMethod "http://localhost:3000/api/bot/fechas/validar?fecha=2026-06-09" -Headers $h
Invoke-RestMethod "http://localhost:3000/api/bot/fechas/validar?fecha=2026-06-07" -Headers $h
Invoke-RestMethod "http://localhost:3000/api/bot/turnos/disponibles?fecha=2026-06-09" -Headers $h
```

## 6. n8n (bot Telegram) — modo pgAdmin + backend en terminal

Con el **backend ya en `npm run dev`** (puerto 3000), levantá solo n8n con Docker:

1. Abrí **Docker Desktop** y esperá a que diga que está running.
2. En PowerShell, desde la **raíz del repo**:

```powershell
cd C:\Users\lucas\OneDrive\Desktop\proyecto-automatizacion-autobot
docker compose up n8n -d --no-deps
```

3. Abrí http://localhost:5678 (primera vez: creá usuario admin de n8n).
4. Importá `n8n/workflows/turnobot-base-sql.json`.
5. En n8n → **Settings → Variables** (o entorno del contenedor):
   - `BACKEND_URL` = `http://host.docker.internal:3000`  
     (desde Docker llega al backend de tu PC; **no** uses `http://backend:3000` si el API no está en Docker)
   - `N8N_API_KEY` = igual que en `.env` (`clave-secreta-para-n8n`)
6. Credencial **Telegram TurnoBot** en el workflow → **Activate**.

Si `docker compose` no levanta n8n, alternativa:

```powershell
docker run -d --name n8n-turnobot -p 5678:5678 -e N8N_HOST=0.0.0.0 -e N8N_PORT=5678 -e BACKEND_URL=http://host.docker.internal:3000 -e N8N_API_KEY=clave-secreta-para-n8n -e N8N_BLOCK_ENV_ACCESS_IN_NODE=false -v turnobot_n8n:/home/node/.n8n n8nio/n8n
```

**Telegram + webhook:** si el bot no responde, en `.env` necesitás `WEBHOOK_URL` con ngrok apuntando a n8n (ver README).

## 7. Docker (opcional, todo junto)

```powershell
cd ..   # raíz del repo
docker compose up --build
```

| Servicio | URL |
|----------|-----|
| API | http://localhost:3000 |
| Panel | http://localhost:5173 |
| n8n | http://localhost:5678 |

En n8n: `BACKEND_URL=http://backend:3000`, `N8N_API_KEY` igual que en `.env`.

## 7. n8n + Telegram

1. Importar `n8n/workflows/turnobot-base-sql.json`.
2. Credencial **Telegram TurnoBot**.
3. Activar workflow.
4. En Telegram: `turno` → fecha hábil → hora de la lista.

**Pruebas sugeridas**

| Entrada | Resultado esperado |
|---------|-------------------|
| `domingo` | Mensaje: día no laborable |
| `9 de julio` (feriado) | Mensaje con feriado |
| `martes` + `09:00` | Turno creado |

## 8. Login admin (seed)

| Rol | Email | Password |
|-----|-------|----------|
| admin | admin@tesis.local | admin123 |
| operador | operador@tesis.local | operador123 |
| viewer | viewer@tesis.local | viewer123 |

## Documentación relacionada

- `docs/etapa5-service-layer.md` — arquitectura backend
- `docs/planificacion-turnos.md` — algoritmo y endpoints
- `docs/guion-video-demo.md` — guión para video de tesis
