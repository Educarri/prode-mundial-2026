import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

const RENAMES: Array<[string, string]> = [
  ["Chequia",             "República Checa"],
  ["República de Corea",  "Corea del Sur"],
  ["Catar",               "Qatar"],
  ["RI de Irán",          "Irán"],
  ["Arabia Saudí",        "Arabia Saudita"],
  ["Islas de Cabo Verde", "Cabo Verde"],
];

async function main() {
  for (const [oldName, newName] of RENAMES) {
    const home = await prisma.match.updateMany({
      where: { homeTeam: oldName },
      data: { homeTeam: newName },
    });
    const away = await prisma.match.updateMany({
      where: { awayTeam: oldName },
      data: { awayTeam: newName },
    });
    console.log(`${oldName} → ${newName}: ${home.count} local, ${away.count} visitante`);
  }
  console.log("✅ Migración de nombres completada");
}

main()
  .catch((e) => { console.error(e); process.exit(1); })
  .finally(() => prisma.$disconnect());
