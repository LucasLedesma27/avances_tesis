import { Router } from "express";
import { requireAuth, requireRole } from "../middleware/auth.js";
import * as adminController from "../controllers/adminController.js";
import * as adminModulesController from "../controllers/adminModulesController.js";
import * as planificacionController from "../controllers/planificacionController.js";
import * as observabilityController from "../controllers/observabilityController.js";

export const adminRouter = Router();
adminRouter.use(requireAuth);

adminRouter.get("/dashboard", adminController.getDashboard);

adminRouter.get("/turnos", adminModulesController.getTurnos);
adminRouter.patch(
  "/turnos/:id/cancelar",
  requireRole(["admin", "operador"]),
  adminModulesController.cancelarTurno,
);

adminRouter.get("/horarios", adminModulesController.getHorarios);
adminRouter.post("/horarios", requireRole(["admin"]), adminModulesController.createHorario);
adminRouter.patch("/horarios/:id", requireRole(["admin"]), adminModulesController.toggleHorario);

adminRouter.get("/usuarios", adminModulesController.getUsuarios);
adminRouter.get("/historial", adminModulesController.getHistorial);

adminRouter.get("/configuracion", adminModulesController.getConfiguracion);
adminRouter.patch(
  "/configuracion/:clave",
  requireRole(["admin"]),
  adminModulesController.updateConfiguracion,
);

adminRouter.get("/planificacion/config", planificacionController.getConfig);
adminRouter.get(
  "/planificacion/preview",
  requireRole(["admin", "operador"]),
  planificacionController.getPreview,
);
adminRouter.post(
  "/planificacion/aplicar",
  requireRole(["admin"]),
  planificacionController.aplicar,
);

adminRouter.get("/feriados", planificacionController.getFeriados);
adminRouter.post(
  "/feriados/sincronizar",
  requireRole(["admin"]),
  planificacionController.sincronizarFeriados,
);

adminRouter.get("/auditoria", adminModulesController.getAuditoria);

adminRouter.get(
  "/observabilidad",
  requireRole(["admin", "operador"]),
  observabilityController.getObservability,
);
