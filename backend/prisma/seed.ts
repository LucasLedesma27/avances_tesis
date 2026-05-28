import "../src/loadEnv.js";
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcrypt";
import { feriadosNacionalesArgentina } from "../src/lib/feriadosArgentina.js";
import { parseDateOnly } from "../src/lib/fechas.js";
import { parseTimeString } from "../src/lib/time.js";

const prisma = new PrismaClient();

const HORARIOS = ["09:00", "09:30", "10:00", "10:30", "11:00", "14:00", "14:30", "15:00"];

const USERS = [
  { email: "admin@tesis.local", password: "admin123", role: "admin" },
  { email: "operador@tesis.local", password: "operador123", role: "operador" },
  { email: "viewer@tesis.local", password: "viewer123", role: "viewer" },
];

const CONFIG = [
  { clave: "hora_inicio", valor: "09:00" },
  { clave: "hora_fin", valor: "18:00" },
  { clave: "duracion_turno", valor: "30" },
  { clave: "trabaja_sabado", valor: "false" },
  { clave: "trabaja_domingo", valor: "false" },
  { clave: "frecuencia_agenda", valor: "diaria" },
  { clave: "meses_planificacion", valor: "3" },
];

async function main() {
  for (const user of USERS) {
    const passwordHash = await bcrypt.hash(user.password, 10);

    await prisma.adminUser.upsert({
      where: { email: user.email },
      update: { role: user.role, activo: true },
      create: {
        email: user.email,
        passwordHash,
        role: user.role,
        activo: true,
      },
    });
  }

  const count = await prisma.horario.count();
  if (count === 0) {
    await prisma.horario.createMany({
      data: HORARIOS.map((h) => ({
        hora: parseTimeString(h),
        activo: true,
      })),
    });
  }

  for (const item of CONFIG) {
    await prisma.configuracionSistema.upsert({
      where: { clave: item.clave },
      update: { valor: item.valor },
      create: item,
    });
  }

  const year = new Date().getFullYear();
  for (const f of feriadosNacionalesArgentina(year)) {
    const fecha = parseDateOnly(f.fecha);
    await prisma.feriado.upsert({
      where: { fecha },
      update: { nombre: f.nombre, tipo: f.tipo, activo: true },
      create: {
        fecha,
        nombre: f.nombre,
        tipo: f.tipo,
        activo: true,
      },
    });
  }
}

main()
  .then(() => prisma.$disconnect())
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });
