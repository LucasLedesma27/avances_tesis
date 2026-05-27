/**
 * Convierte nodos Postgres del workflow TurnoBot a HTTP Request (Etapa 3).
 * Uso: node scripts/migrate-workflow-to-api.mjs
 */
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const workflowPath = path.join(
  __dirname,
  "../n8n/workflows/turnobot-base-sql.json",
);

const BASE = "={{ $env.BACKEND_URL || 'http://backend:3000' }}";
const TG = "$('Normalizar Entrada').item.json.telegram_id";
const NORM = "$('Normalizar Entrada')";
const FECHA = "$('Interpretar Fecha').item.json.fecha_parseada";
const HORA = "$('Validar Hora').item.json.hora_parseada";
const USR = "$('PG - Leer Usuario Final').item.json";

function headers() {
  return {
    sendHeaders: true,
    headerParameters: {
      parameters: [
        { name: "x-n8n-api-key", value: "={{ $env.N8N_API_KEY }}" },
        { name: "Content-Type", value: "application/json" },
      ],
    },
  };
}

function httpNode(method, url, extra = {}) {
  return {
    method,
    url,
    ...headers(),
    options: {},
    ...extra,
  };
}

const API_NODES = {
  "PG - Crear o Actualizar Usuario": httpNode(
    "POST",
    `${BASE}/api/bot/usuarios/upsert`,
    {
      sendBody: true,
      specifyBody: "json",
      jsonBody: `={{ JSON.stringify({ telegramId: ${TG}, nombre: ${NORM}.item.json.nombre }) }}`,
    },
  ),
  "PG - Iniciar Flujo Turno": httpNode(
    "PATCH",
    `={{ ($env.BACKEND_URL || 'http://backend:3000') + '/api/bot/usuarios/' + ${TG} + '/iniciar-turno' }}`,
  ),
  "PG - Guardar Fecha Temp": httpNode(
    "PATCH",
    `={{ ($env.BACKEND_URL || 'http://backend:3000') + '/api/bot/usuarios/' + ${TG} + '/fecha-temp' }}`,
    {
      sendBody: true,
      specifyBody: "json",
      jsonBody: `={{ JSON.stringify({ fecha: ${FECHA} }) }}`,
    },
  ),
  "PG - Validar Horario": httpNode(
    "GET",
    `${BASE}/api/bot/horarios/validar`,
    {
      sendQuery: true,
      queryParameters: {
        parameters: [{ name: "hora", value: `={{ ${HORA} }}` }],
      },
    },
  ),
  "PG - Guardar Hora Temp": httpNode(
    "PATCH",
    `={{ ($env.BACKEND_URL || 'http://backend:3000') + '/api/bot/usuarios/' + ${TG} + '/hora-temp' }}`,
    {
      sendBody: true,
      specifyBody: "json",
      jsonBody: `={{ JSON.stringify({ hora: ${HORA} }) }}`,
    },
  ),
  "PG - Leer Usuario Final": httpNode(
    "GET",
    `={{ ($env.BACKEND_URL || 'http://backend:3000') + '/api/bot/usuarios/' + ${TG} }}`,
  ),
  "PG - Validar Duplicado": httpNode(
    "GET",
    `${BASE}/api/bot/turnos/duplicado`,
    {
      sendQuery: true,
      queryParameters: {
        parameters: [
          { name: "fecha", value: `={{ ${USR}.fecha_temp }}` },
          { name: "hora", value: `={{ ${HORA} }}` },
        ],
      },
    },
  ),
  "PG - Resetear Usuario": httpNode(
    "PATCH",
    `={{ ($env.BACKEND_URL || 'http://backend:3000') + '/api/bot/usuarios/' + ${TG} + '/reset' }}`,
  ),
  "PG - Crear Turno": httpNode("POST", `${BASE}/api/bot/turnos`, {
    sendBody: true,
    specifyBody: "json",
    jsonBody: `={{ JSON.stringify({ usuarioId: ${USR}.id, fecha: ${USR}.fecha_temp, hora: ${HORA}, observaciones: null }) }}`,
  }),
  "PG - Cancelar Flujo": httpNode(
    "PATCH",
    `={{ ($env.BACKEND_URL || 'http://backend:3000') + '/api/bot/usuarios/' + ${TG} + '/reset' }}`,
  ),
  "PG - Mis turnos": httpNode(
    "GET",
    `={{ ($env.BACKEND_URL || 'http://backend:3000') + '/api/bot/turnos/mis-turnos/' + ${TG} }}`,
  ),
  "PG - Historial Inicio Reserva": httpNode("POST", `${BASE}/api/bot/historial`, {
    sendBody: true,
    specifyBody: "json",
    jsonBody: `={{ JSON.stringify({ telegramId: ${TG}, evento: 'inicio_reserva', detalle: 'El usuario inició el flujo de reserva' }) }}`,
  }),
  "PG - Historial Cancelación": httpNode("POST", `${BASE}/api/bot/historial`, {
    sendBody: true,
    specifyBody: "json",
    jsonBody: `={{ JSON.stringify({ telegramId: ${TG}, evento: 'flujo_cancelado', detalle: 'El usuario canceló el flujo actual' }) }}`,
  }),
  "PG - Historial Turno Creado": httpNode("POST", `${BASE}/api/bot/historial`, {
    sendBody: true,
    specifyBody: "json",
    jsonBody: `={{ JSON.stringify({ telegramId: ${TG}, evento: 'turno_creado', detalle: 'Se registró un turno correctamente' }) }}`,
  }),
  "PG - Historial Consulta Mis Turnos": httpNode(
    "POST",
    `${BASE}/api/bot/historial`,
    {
      sendBody: true,
      specifyBody: "json",
      jsonBody: `={{ JSON.stringify({ telegramId: ${TG}, evento: 'consulta_mis_turnos', detalle: 'El usuario consultó sus turnos' }) }}`,
    },
  ),
};

const ALWAYS_OUTPUT = new Set(["PG - Validar Duplicado"]);

const wf = JSON.parse(fs.readFileSync(workflowPath, "utf8"));
let migrated = 0;

for (const node of wf.nodes) {
  const spec = API_NODES[node.name];
  if (!spec) continue;

  node.type = "n8n-nodes-base.httpRequest";
  node.typeVersion = 4.2;
  node.parameters = spec;
  delete node.credentials;

  if (ALWAYS_OUTPUT.has(node.name)) {
    node.alwaysOutputData = true;
  }

  migrated++;
}

wf.name = "TurnoBot - API (migrado)";
wf.meta = {
  ...(wf.meta ?? {}),
  etapa: 3,
  arquitectura: "Telegram → n8n → Backend API → PostgreSQL",
};

fs.writeFileSync(workflowPath, JSON.stringify(wf, null, 2) + "\n");
console.log(`Migrados ${migrated} nodos Postgres → HTTP Request en ${workflowPath}`);
