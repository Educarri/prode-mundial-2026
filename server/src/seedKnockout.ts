import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

// 32 partidos de fase eliminatoria — equipos como "Por definir" hasta que el admin los actualice
const knockoutMatches = [
  // ─── RONDA DE 32 (16 partidos) ─────────────────────────────────────────────
  // Julio 3
  { homeTeam: "Por definir", awayTeam: "Por definir", scheduledDate: new Date("2026-07-03T18:00:00Z"), phase: "round32", stadium: "Hard Rock Stadium, Miami Gardens, FL" },
  { homeTeam: "Por definir", awayTeam: "Por definir", scheduledDate: new Date("2026-07-03T22:00:00Z"), phase: "round32", stadium: "AT&T Stadium, Arlington, TX" },
  // Julio 4
  { homeTeam: "Por definir", awayTeam: "Por definir", scheduledDate: new Date("2026-07-04T18:00:00Z"), phase: "round32", stadium: "Rose Bowl, Pasadena, CA" },
  { homeTeam: "Por definir", awayTeam: "Por definir", scheduledDate: new Date("2026-07-04T22:00:00Z"), phase: "round32", stadium: "Arrowhead Stadium, Kansas City, MO" },
  // Julio 5
  { homeTeam: "Por definir", awayTeam: "Por definir", scheduledDate: new Date("2026-07-05T18:00:00Z"), phase: "round32", stadium: "Gillette Stadium, Foxborough, MA" },
  { homeTeam: "Por definir", awayTeam: "Por definir", scheduledDate: new Date("2026-07-05T22:00:00Z"), phase: "round32", stadium: "NRG Stadium, Houston, TX" },
  // Julio 6
  { homeTeam: "Por definir", awayTeam: "Por definir", scheduledDate: new Date("2026-07-06T18:00:00Z"), phase: "round32", stadium: "Levi's Stadium, Santa Clara, CA" },
  { homeTeam: "Por definir", awayTeam: "Por definir", scheduledDate: new Date("2026-07-06T22:00:00Z"), phase: "round32", stadium: "Allegiant Stadium, Las Vegas, NV" },
  // Julio 7
  { homeTeam: "Por definir", awayTeam: "Por definir", scheduledDate: new Date("2026-07-07T18:00:00Z"), phase: "round32", stadium: "MetLife Stadium, East Rutherford, NJ" },
  { homeTeam: "Por definir", awayTeam: "Por definir", scheduledDate: new Date("2026-07-07T22:00:00Z"), phase: "round32", stadium: "Lincoln Financial Field, Philadelphia, PA" },
  // Julio 8
  { homeTeam: "Por definir", awayTeam: "Por definir", scheduledDate: new Date("2026-07-08T18:00:00Z"), phase: "round32", stadium: "SoFi Stadium, Inglewood, CA" },
  { homeTeam: "Por definir", awayTeam: "Por definir", scheduledDate: new Date("2026-07-08T22:00:00Z"), phase: "round32", stadium: "AT&T Stadium, Arlington, TX" },
  // Julio 9
  { homeTeam: "Por definir", awayTeam: "Por definir", scheduledDate: new Date("2026-07-09T18:00:00Z"), phase: "round32", stadium: "Hard Rock Stadium, Miami Gardens, FL" },
  { homeTeam: "Por definir", awayTeam: "Por definir", scheduledDate: new Date("2026-07-09T22:00:00Z"), phase: "round32", stadium: "Rose Bowl, Pasadena, CA" },
  // Julio 10
  { homeTeam: "Por definir", awayTeam: "Por definir", scheduledDate: new Date("2026-07-10T18:00:00Z"), phase: "round32", stadium: "NRG Stadium, Houston, TX" },
  { homeTeam: "Por definir", awayTeam: "Por definir", scheduledDate: new Date("2026-07-10T22:00:00Z"), phase: "round32", stadium: "Arrowhead Stadium, Kansas City, MO" },

  // ─── OCTAVOS DE FINAL (8 partidos) ─────────────────────────────────────────
  { homeTeam: "Por definir", awayTeam: "Por definir", scheduledDate: new Date("2026-07-13T22:00:00Z"), phase: "round16", stadium: "MetLife Stadium, East Rutherford, NJ" },
  { homeTeam: "Por definir", awayTeam: "Por definir", scheduledDate: new Date("2026-07-14T18:00:00Z"), phase: "round16", stadium: "AT&T Stadium, Arlington, TX" },
  { homeTeam: "Por definir", awayTeam: "Por definir", scheduledDate: new Date("2026-07-14T22:00:00Z"), phase: "round16", stadium: "Rose Bowl, Pasadena, CA" },
  { homeTeam: "Por definir", awayTeam: "Por definir", scheduledDate: new Date("2026-07-15T18:00:00Z"), phase: "round16", stadium: "Hard Rock Stadium, Miami Gardens, FL" },
  { homeTeam: "Por definir", awayTeam: "Por definir", scheduledDate: new Date("2026-07-15T22:00:00Z"), phase: "round16", stadium: "SoFi Stadium, Inglewood, CA" },
  { homeTeam: "Por definir", awayTeam: "Por definir", scheduledDate: new Date("2026-07-16T18:00:00Z"), phase: "round16", stadium: "Levi's Stadium, Santa Clara, CA" },
  { homeTeam: "Por definir", awayTeam: "Por definir", scheduledDate: new Date("2026-07-16T22:00:00Z"), phase: "round16", stadium: "Allegiant Stadium, Las Vegas, NV" },
  { homeTeam: "Por definir", awayTeam: "Por definir", scheduledDate: new Date("2026-07-17T22:00:00Z"), phase: "round16", stadium: "Arrowhead Stadium, Kansas City, MO" },

  // ─── CUARTOS DE FINAL (4 partidos) ─────────────────────────────────────────
  { homeTeam: "Por definir", awayTeam: "Por definir", scheduledDate: new Date("2026-07-19T22:00:00Z"), phase: "quarterfinals", stadium: "MetLife Stadium, East Rutherford, NJ" },
  { homeTeam: "Por definir", awayTeam: "Por definir", scheduledDate: new Date("2026-07-20T22:00:00Z"), phase: "quarterfinals", stadium: "AT&T Stadium, Arlington, TX" },
  { homeTeam: "Por definir", awayTeam: "Por definir", scheduledDate: new Date("2026-07-21T18:00:00Z"), phase: "quarterfinals", stadium: "Rose Bowl, Pasadena, CA" },
  { homeTeam: "Por definir", awayTeam: "Por definir", scheduledDate: new Date("2026-07-21T22:00:00Z"), phase: "quarterfinals", stadium: "Hard Rock Stadium, Miami Gardens, FL" },

  // ─── SEMIFINALES (2 partidos) ───────────────────────────────────────────────
  { homeTeam: "Por definir", awayTeam: "Por definir", scheduledDate: new Date("2026-07-24T22:00:00Z"), phase: "semifinals", stadium: "AT&T Stadium, Arlington, TX" },
  { homeTeam: "Por definir", awayTeam: "Por definir", scheduledDate: new Date("2026-07-25T22:00:00Z"), phase: "semifinals", stadium: "MetLife Stadium, East Rutherford, NJ" },

  // ─── TERCER PUESTO (1 partido) ──────────────────────────────────────────────
  { homeTeam: "Por definir", awayTeam: "Por definir", scheduledDate: new Date("2026-07-28T22:00:00Z"), phase: "third_place", stadium: "Hard Rock Stadium, Miami Gardens, FL" },

  // ─── FINAL (1 partido) ─────────────────────────────────────────────────────
  { homeTeam: "Por definir", awayTeam: "Por definir", scheduledDate: new Date("2026-07-29T22:00:00Z"), phase: "final", stadium: "MetLife Stadium, East Rutherford, NJ" },
];

async function main() {
  const phases = ["round32", "round16", "quarterfinals", "semifinals", "third_place", "final"];
  let totalCreated = 0;

  for (const phase of phases) {
    const existing = await prisma.match.count({ where: { phase } });
    if (existing > 0) {
      console.log(`  ↩ ${phase}: ya existen ${existing} partidos, se omite.`);
      continue;
    }
    const toCreate = knockoutMatches.filter((m) => m.phase === phase);
    if (toCreate.length === 0) continue;
    const result = await prisma.match.createMany({ data: toCreate });
    console.log(`  ✓ ${phase}: ${result.count} partidos creados.`);
    totalCreated += result.count;
  }

  console.log(`\nTotal: ${totalCreated} partidos eliminatorios nuevos.`);
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
