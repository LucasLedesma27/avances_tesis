# Guión — Video demo TurnoBot (tesis / venta)

**Duración sugerida:** 4–6 minutos  
**Formato:** Pantalla compartida + voz en off (o cámara breve al inicio/final)  
**Público:** Tribunal, clientes potenciales, o redes (LinkedIn / presentación académica)

---

## Mensaje central (una frase)

> *TurnoBot es una plataforma de gestión de turnos que combina un bot conversacional en Telegram, automatización low-code y un panel administrativo con métricas en tiempo real — todo sobre una misma API y base de datos.*

---

## Estructura del video

| Bloque | Tiempo | Contenido |
|--------|--------|-----------|
| 1. Gancho | 0:00–0:30 | Problema + solución |
| 2. Arquitectura | 0:30–1:00 | Diagrama rápido |
| 3. Bot Telegram | 1:00–3:00 | Flujo completo + validaciones |
| 4. Panel admin | 3:00–5:00 | Dashboard y gestión |
| 5. Cierre | 5:00–6:00 | Valor + stack + próximos pasos |

---

## BLOQUE 1 — Gancho (0:00 – 0:30)

**En pantalla:** Logo o título “TurnoBot — Gestión automatizada de turnos”. Opcional: chat de Telegram borroso de fondo.

**Voz en off:**

> “Reservar un turno no debería ser un trámite. TurnoBot permite que cualquier persona reserve desde Telegram en segundos, mientras el equipo administra todo desde un panel web con datos en vivo.
>
> No es solo un chatbot: es una plataforma con backend propio, base PostgreSQL y automatización con n8n.”

**En pantalla (texto breve):**  
`Telegram · n8n · API · PostgreSQL · Panel React`

---

## BLOQUE 2 — Arquitectura (0:30 – 1:00)

**En pantalla:** Diagrama simple (puede ser slide o dibujo en `docs/arquitectura.md`):

```
Usuario (Telegram) → n8n → Backend API → PostgreSQL
                              ↑
                    Panel administrativo
```

**Voz en off:**

> “El usuario habla con Telegram. n8n interpreta el mensaje y llama a nuestra API — no escribe SQL directo. El backend valida horarios, evita duplicados y guarda en PostgreSQL. El mismo backend alimenta el panel admin: un solo sistema, dos interfaces.”

**Tip de grabación:** 15 segundos bastan; no entrar en detalle técnico profundo.

---

## BLOQUE 3 — Demo del bot en Telegram (1:00 – 3:00)

**En pantalla:** Telegram en el celular (espejo de pantalla) o Telegram Desktop. Bot real, chat limpio o conversación nueva.

### Escena 3.1 — Iniciar reserva (1:00 – 1:25)

**Acción:** Escribir `turno`

**Voz en off:**

> “Escribo *turno* y el sistema inicia el flujo de reserva. Detrás, n8n normaliza el mensaje y registra al usuario en la base mediante la API.”

**En pantalla:** Mensaje del bot pidiendo fecha (como en tu prueba real).

---

### Escena 3.2 — Validación de fecha (1:25 – 1:50)

**Acción:** Escribir algo inválido, ej. `nanana` o `asdf`

**Voz en off:**

> “Si la fecha no se entiende, el bot no rompe el flujo: responde con un mensaje claro y ejemplos. Eso es validación conversacional.”

**En pantalla:** Mensaje “No pude entender la fecha…”

**Acción:** Escribir fecha válida, ej. `20/05` o `mañana`

**Voz en off:**

> “Con una fecha válida, pasa al siguiente paso y me pide la hora.”

---

### Escena 3.3 — Validación de hora (1:50 – 2:15)

**Acción:** Escribir hora inválida, ej. `1000` (sin dos puntos)

**Voz en off:**

> “Lo mismo con la hora: formato incorrecto, mensaje de ayuda. Solo acepta horarios que existen en el sistema y están activos en el panel.”

**Acción:** Escribir `10:00` (u otra del seed)

**Voz en off:**

> “Al confirmar un horario disponible, la API crea el turno, registra el historial y resetea el estado del usuario.”

**En pantalla:** Mensaje “Listo ✅ Tu turno quedó reservado…”

---

### Escena 3.4 — Comandos extra (2:15 – 2:45) — opcional pero suma

**Acción A:** `mis turnos`

**Voz en off:**

> “Con *mis turnos* consulto mis reservas sin hablar con un operador.”

**Acción B (rápida):** `turno` → `cancelar`

**Voz en off:**

> “Si me arrepiento, *cancelar* aborta el flujo actual. Todo queda trazado en historial.”

---

### Escena 3.5 — Puente al panel (2:45 – 3:00)

**Voz en off:**

> “Lo que acabo de reservar por Telegram ya está en el panel administrativo. Pasemos a verlo.”

**Tip:** Corte seco a navegador.

---

## BLOQUE 4 — Panel administrativo (3:00 – 5:00)

**En pantalla:** http://localhost:5173 (o URL de producción si desplegás). Login `admin@tesis.local` (no mostrar contraseña en pantalla; escribir fuera de cámara o usar autocompletar).

### Escena 4.1 — Login y primera impresión (3:00 – 3:20)

**Voz en off:**

> “El panel es para el equipo de gestión: roles de administrador, operador y solo lectura. Entro como administrador.”

**En pantalla:** Dashboard con KPIs y gráficos.

---

### Escena 4.2 — Dashboard / analítica (3:20 – 3:50)

**Voz en off:**

> “El dashboard muestra turnos del día, actividad de la semana, horarios más usados, cancelaciones y evolución mensual. Los datos vienen de la misma base que alimenta el bot — no hay duplicación de información.”

**Acción:** Señalar con el cursor:
- Tarjeta “Turnos hoy”
- Gráfico “Turnos por día”
- “Horarios más usados”
- “Próximos turnos” (debería aparecer la reserva de la demo)

---

### Escena 4.3 — Turnos (3:50 – 4:15)

**En pantalla:** Menú **Turnos**

**Voz en off:**

> “Aquí veo el detalle operativo: quién reservó, fecha, hora y estado. Un operador puede cancelar un turno; la acción queda en auditoría.”

**Acción (opcional):** Mostrar la fila del turno creado en Telegram; cancelar uno de prueba si querés mostrar el flujo inverso.

---

### Escena 4.4 — Horarios y usuarios (4:15 – 4:40)

**En pantalla:** **Horarios** → franjas activas (09:00, 10:00, etc.)

**Voz en off:**

> “Los horarios se configuran desde el panel. El bot solo ofrece franjas activas: si desactivo una hora, deja de estar disponible en Telegram.”

**En pantalla:** **Usuarios** (usuarios de Telegram con cantidad de turnos)

**Voz en off:**

> “Cada usuario de Telegram queda registrado con su ID y actividad. Es la capa de negocio unificada.”

---

### Escena 4.5 — Configuración / auditoría (4:40 – 5:00) — breve

**En pantalla:** **Configuración** o bloque “Auditoría reciente” en Dashboard

**Voz en off:**

> “Parámetros del sistema editables sin tocar código, y registro de acciones administrativas para trazabilidad.”

---

## BLOQUE 5 — Cierre (5:00 – 6:00)

**En pantalla:** Volver al diagrama de arquitectura o split screen Telegram + Panel.

**Voz en off:**

> “En resumen: TurnoBot reduce fricción para el usuario final — reserva por mensaje — y da control al negocio con panel, métricas y validaciones centralizadas en la API.
>
> Está dockerizado, listo para escalar a cloud, y combina low-code con backend desacoplado: ideal para organizaciones que quieren automatizar sin perder ownership del dato.
>
> ¿Querés ver una demo en vivo o el código del proyecto? [dejá tu contacto / GitHub / mail].”

**En pantalla (texto final):**

- TurnoBot — Plataforma de gestión de turnos  
- Stack: Telegram · n8n · Node.js · PostgreSQL · React  
- [Tu nombre / institución / año]

---

## Checklist antes de grabar

- [ ] Docker + ngrok corriendo (o entorno de producción estable)
- [ ] Seed ejecutado (horarios + admin)
- [ ] Workflow publicado y probado una vez
- [ ] Limpiar chat de Telegram o usar conversación clara
- [ ] Panel en zoom 110–125 % para legibilidad
- [ ] Ocultar contraseñas, tokens y `.env`
- [ ] Reservar un turno **en vivo** durante la grabación (más impacto que solo capturas)
- [ ] Música de fondo suave opcional (volumen bajo)

---

## Variantes de duración

| Versión | Qué cortar |
|---------|------------|
| **Corta (2 min)** | Sin arquitectura, sin `mis turnos`/cancelar, dashboard solo KPIs + turno visible |
| **Media (4 min)** | Guión completo sin configuración/auditoría |
| **Larga (6+ min)** | Agregar n8n (3 segundos de workflow + execution verde) y pgAdmin (tabla `turnos`) |

---

## Frases “de venta” opcionales (usar 1–2, no todas)

- “Menos llamadas, menos planillas, más turnos confirmados.”
- “El cliente reserva donde ya está: Telegram.”
- “Una sola fuente de verdad para bot y panel.”
- “Validaciones de negocio en el backend, no repartidas en diez scripts.”
- “Preparado para crecer: recordatorios, más canales, deploy en cloud.”

---

## Guion teleprompter (texto continuo — 4 min)

> Reservar un turno no debería ser un trámite. Con TurnoBot, el usuario reserva desde Telegram en segundos, y el equipo lo administra desde un panel web con datos en vivo. No es solo un chatbot: es una plataforma con API propia, PostgreSQL y automatización con n8n.
>
> El flujo es simple: Telegram, n8n, backend y base de datos; el panel usa la misma API. Escribo *turno* y el bot me pide la fecha. Si me equivoco, me ayuda con ejemplos. Elijo el día y la hora; si el horario no existe o está ocupado, me lo dice. Al confirmar, el turno queda guardado y recibo la confirmación al instante.
>
> Con *mis turnos* consulto mis reservas; con *cancelar* puedo salir del flujo. Todo eso ya está en el panel: turnos del día, gráficos de demanda, horarios más usados y próximas reservas. Desde Turnos gestiono cada cita; en Horarios defino qué franjas están activas para el bot; en Usuarios veo quién interactúa por Telegram.
>
> TurnoBot une experiencia conversacional y gestión profesional en un solo sistema dockerizado y escalable. Menos fricción para el usuario, más control para el negocio. Gracias por ver la demo.

---

*Documento para grabación — proyecto automatización ET2*
