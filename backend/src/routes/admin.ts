import { Router } from "express";
import { z } from "zod";
import { requireAuth, requireRole } from "../middleware/auth.js";
import { prisma } from "../lib/prisma.js";
import * as turnoService from "../services/turnoService.js";
import * as horarioService from "../services/horarioService.js";
import * as auditoriaService from "../services/auditoriaService.js";
import * as analyticsService from "../services/analyticsService.js";

export const adminRouter = Router();
adminRouter.use(requireAuth);

adminRouter.get("/dashboard", async (_req, res) => {
  const [stats, charts, horariosActivos] = await Promise.all([
    turnoService.dashboardStats(),
    analyticsService.getDashboardAnalytics(),
    prisma.horario.count({ where: { activo: true } }),
  ]);

  res.json({
    ...stats,
    cancelados: stats.cancelaciones,
    horariosActivos,
    charts,
  });
});

adminRouter.get("/turnos", async (req, res) => {
  const fecha = req.query.fecha ? new Date(String(req.query.fecha)) : new Date();
  res.json(await turnoService.listTurnosDelDia(fecha));
});

adminRouter.patch("/turnos/:id/cancelar", requireRole(["admin","operador"]), async (req, res) => {
  const id = z.coerce.number().parse(req.params.id);
  const turno = await turnoService.cancelarTurno(id);
  await auditoriaService.registrarAuditoria((req as any).user?.email, "cancelar_turno", "turno", `Turno ${id} cancelado`);
  res.json(turno);
});

adminRouter.get("/horarios", async (req, res) => {
  const activoOnly = req.query.activo === "true";
  res.json(await horarioService.listHorarios(activoOnly));
});

adminRouter.post("/horarios", requireRole(["admin"]), async (req, res) => {
  const { hora, activo } = z
    .object({ hora: z.string(), activo: z.boolean().optional() })
    .parse(req.body);

  const horario = await horarioService.createHorario(
    new Date(`1970-01-01T${hora}`),
    activo ?? true,
  );
  await auditoriaService.registrarAuditoria((req as any).user?.email, "crear_horario", "horario", `Horario ${hora}`);
  res.status(201).json(horario);
});

adminRouter.patch("/horarios/:id", requireRole(["admin"]), async (req, res) => {
  const id = z.coerce.number().parse(req.params.id);
  const activo = z.boolean().parse(req.body.activo);
  res.json(await horarioService.toggleHorario(id, activo));
});

adminRouter.get("/usuarios", async (_req, res) => {
  const usuarios = await prisma.usuario.findMany({
    orderBy: { updatedAt: "desc" },
    include: { _count: { select: { turnos: true } } },
  });
  res.json(usuarios);
});

adminRouter.get("/historial", async (req, res) => {
  const limit = z.coerce.number().min(1).max(200).default(50).parse(req.query.limit ?? 50);
  const eventos = await prisma.historialEvento.findMany({
    orderBy: { createdAt: "desc" },
    take: limit,
  });
  res.json(eventos);
});


adminRouter.get("/configuracion", async (_req, res) => {
  const config = await prisma.configuracionSistema.findMany({
    orderBy: { clave: "asc" },
  });
  res.json(config);
});

adminRouter.patch("/configuracion/:clave", requireRole(["admin"]), async (req, res) => {
  const clave = z.string().parse(req.params.clave);
  const valor = z.string().parse(req.body.valor);

  const config = await prisma.configuracionSistema.upsert({
    where: { clave },
    update: { valor },
    create: { clave, valor },
  });

  await auditoriaService.registrarAuditoria(
    (req as any).user?.email,
    "actualizar_configuracion",
    "configuracion",
    `${clave} actualizado`,
  );

  res.json(config);
});

adminRouter.get("/auditoria", async (_req, res) => {
  const logs = await prisma.auditoria.findMany({
    orderBy: { createdAt: "desc" },
    take: 100,
  });

  res.json(logs);
});
