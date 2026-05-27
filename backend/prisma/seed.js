import { PrismaClient } from "@prisma/client";
import bcrypt from "bcrypt";
const prisma = new PrismaClient();
async function main() {
    const email = process.env.ADMIN_EMAIL ?? "admin@tesis.local";
    const password = process.env.ADMIN_PASSWORD ?? "admin123";
    const passwordHash = await bcrypt.hash(password, 10);
    await prisma.adminUser.upsert({
        where: { email },
        update: {},
        create: { email, passwordHash },
    });
    const horariosCount = await prisma.horario.count();
    if (horariosCount === 0) {
        await prisma.horario.createMany({
            data: [
                { diaSemana: 1, horaInicio: new Date("1970-01-01T09:00:00"), horaFin: new Date("1970-01-01T09:30:00"), activo: true },
                { diaSemana: 1, horaInicio: new Date("1970-01-01T09:30:00"), horaFin: new Date("1970-01-01T10:00:00"), activo: true },
                { diaSemana: 3, horaInicio: new Date("1970-01-01T14:00:00"), horaFin: new Date("1970-01-01T14:30:00"), activo: true },
            ],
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
