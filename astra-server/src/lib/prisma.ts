import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function enableWAL(): Promise<void> {
  // PRAGMA en SQLite devuelve filas; usar $queryRawUnsafe en lugar de $executeRawUnsafe
  await prisma.$queryRawUnsafe("PRAGMA journal_mode=WAL;");
  await prisma.$queryRawUnsafe("PRAGMA busy_timeout=5000;");
}

enableWAL().catch((err) => {
  console.error("Failed to enable WAL mode:", err);
});

export default prisma;
