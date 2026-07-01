# Etapa 9 - CI/CD

## Objetivo

Automatizar controles de calidad y despliegue para que cada cambio pase por el flujo:

```text
push / pull request -> lint -> test -> build -> deploy
```

## Archivos agregados

| Archivo | Proposito |
| --- | --- |
| `.github/workflows/ci.yml` | Pipeline de calidad para backend, frontend, configuracion y Docker |
| `.github/workflows/deploy.yml` | Deploy automatico mediante deploy hooks cuando CI termina bien |
| `.github/dependabot.yml` | PRs semanales de actualizacion de dependencias |

## Pipeline CI

El workflow `CI` se ejecuta en `push`, `pull_request` y manualmente.

Valida:

- Backend: `npm ci`, `prisma generate`, `npm run lint`, `npm test`, `npm run build`.
- Frontend: `npm ci`, `npm run lint`, `npm test`, `npm run build`.
- Configuracion: JSON de Railway/Vercel y `docker compose config`.
- Docker: build de imagen backend y frontend.

Como la etapa 10 todavia no implementa tests reales, `npm test` queda como alias temporal de `npm run lint`. Esto permite que el pipeline tenga el paso formal de testing sin inventar pruebas falsas.

## Deploy

El workflow `Deploy` se ejecuta:

- Automaticamente cuando `CI` termina correctamente en `main` o `master`.
- Manualmente desde GitHub Actions con `workflow_dispatch`.

Usa deploy hooks opcionales:

| Provider | Variable de repositorio | Secret requerido |
| --- | --- | --- |
| Render | `ENABLE_RENDER_DEPLOY=true` | `RENDER_DEPLOY_HOOK_URL` |
| Vercel | `ENABLE_VERCEL_DEPLOY=true` | `VERCEL_DEPLOY_HOOK_URL` |
| Railway | `ENABLE_RAILWAY_DEPLOY=true` | `RAILWAY_DEPLOY_HOOK_URL` |

Si una variable no esta activa, ese provider se omite.

## Secrets recomendados

En GitHub: `Settings -> Secrets and variables -> Actions`.

Secrets:

```text
RENDER_DEPLOY_HOOK_URL
VERCEL_DEPLOY_HOOK_URL
RAILWAY_DEPLOY_HOOK_URL
```

Variables:

```text
ENABLE_RENDER_DEPLOY=true
ENABLE_VERCEL_DEPLOY=true
ENABLE_RAILWAY_DEPLOY=false
```

Los secrets de runtime (`DATABASE_URL`, `JWT_SECRET`, `N8N_API_KEY`, etc.) deben seguir viviendo en Render, Vercel, Railway, Fly.io o el VPS. GitHub solo necesita los deploy hooks.

## Checklist de defensa

- Mostrar un PR con CI ejecutado.
- Mostrar jobs separados para backend, frontend, config y Docker.
- Mostrar que deploy corre solo despues de CI exitoso.
- Explicar que los secrets no estan en el repositorio.
- Explicar que los tests reales quedan para la etapa 10.

