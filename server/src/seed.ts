import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

// ============================================================================
// FIXTURE OFICIAL — MUNDIAL 2026 USA/CANADA/MEXICO
// Fase de Grupos — 72 partidos
// Fuente: FIFA.com (mayo 2026)
// Horarios en UTC (convertidos desde hora Argentina UTC-3)
//
// GRUPOS:
//   A: México · Sudáfrica · República de Corea · Chequia
//   B: Canadá · Bosnia y Herzegovina · Catar · Suiza
//   C: Brasil · Marruecos · Haití · Escocia
//   D: EE. UU. · Paraguay · Australia · Turquía
//   E: Alemania · Curazao · Costa de Marfil · Ecuador
//   F: Países Bajos · Japón · Suecia · Túnez
//   G: Bélgica · Egipto · RI de Irán · Nueva Zelanda
//   H: España · Islas de Cabo Verde · Arabia Saudí · Uruguay
//   I: Francia · Senegal · Irak · Noruega
//   J: Argentina · Argelia · Austria · Jordania
//   K: Portugal · RD Congo · Uzbekistán · Colombia
//   L: Inglaterra · Croacia · Ghana · Panamá
// ============================================================================

const groupMatches = [
  // ─── GRUPO A: México · Sudáfrica · República de Corea · Chequia ───────────
  {
    homeTeam: "México", awayTeam: "Sudáfrica",
    phase: "groups", group: "A",
    scheduledDate: new Date("2026-06-11T19:00:00Z"),
    stadium: "Estadio Azteca, Ciudad de México",
  },
  {
    homeTeam: "República de Corea", awayTeam: "Chequia",
    phase: "groups", group: "A",
    scheduledDate: new Date("2026-06-12T02:00:00Z"),
    stadium: "Estadio Akron, Guadalajara",
  },
  {
    homeTeam: "Chequia", awayTeam: "Sudáfrica",
    phase: "groups", group: "A",
    scheduledDate: new Date("2026-06-18T16:00:00Z"),
    stadium: "Mercedes-Benz Stadium, Atlanta",
  },
  {
    homeTeam: "México", awayTeam: "República de Corea",
    phase: "groups", group: "A",
    scheduledDate: new Date("2026-06-19T01:00:00Z"),
    stadium: "Estadio Akron, Guadalajara",
  },
  {
    homeTeam: "Chequia", awayTeam: "México",
    phase: "groups", group: "A",
    scheduledDate: new Date("2026-06-25T01:00:00Z"),
    stadium: "Estadio Azteca, Ciudad de México",
  },
  {
    homeTeam: "Sudáfrica", awayTeam: "República de Corea",
    phase: "groups", group: "A",
    scheduledDate: new Date("2026-06-25T01:00:00Z"),
    stadium: "Estadio BBVA, Monterrey",
  },

  // ─── GRUPO B: Canadá · Bosnia y Herzegovina · Catar · Suiza ──────────────
  {
    homeTeam: "Canadá", awayTeam: "Bosnia y Herzegovina",
    phase: "groups", group: "B",
    scheduledDate: new Date("2026-06-12T19:00:00Z"),
    stadium: "BMO Field, Toronto",
  },
  {
    homeTeam: "Catar", awayTeam: "Suiza",
    phase: "groups", group: "B",
    scheduledDate: new Date("2026-06-13T19:00:00Z"),
    stadium: "Levi's Stadium, Santa Clara",
  },
  {
    homeTeam: "Suiza", awayTeam: "Bosnia y Herzegovina",
    phase: "groups", group: "B",
    scheduledDate: new Date("2026-06-18T19:00:00Z"),
    stadium: "SoFi Stadium, Los Ángeles",
  },
  {
    homeTeam: "Canadá", awayTeam: "Catar",
    phase: "groups", group: "B",
    scheduledDate: new Date("2026-06-18T22:00:00Z"),
    stadium: "BC Place, Vancouver",
  },
  {
    homeTeam: "Suiza", awayTeam: "Canadá",
    phase: "groups", group: "B",
    scheduledDate: new Date("2026-06-24T19:00:00Z"),
    stadium: "BC Place, Vancouver",
  },
  {
    homeTeam: "Bosnia y Herzegovina", awayTeam: "Catar",
    phase: "groups", group: "B",
    scheduledDate: new Date("2026-06-24T19:00:00Z"),
    stadium: "Lumen Field, Seattle",
  },

  // ─── GRUPO C: Brasil · Marruecos · Haití · Escocia ───────────────────────
  {
    homeTeam: "Brasil", awayTeam: "Marruecos",
    phase: "groups", group: "C",
    scheduledDate: new Date("2026-06-13T22:00:00Z"),
    stadium: "MetLife Stadium, East Rutherford",
  },
  {
    homeTeam: "Haití", awayTeam: "Escocia",
    phase: "groups", group: "C",
    scheduledDate: new Date("2026-06-14T01:00:00Z"),
    stadium: "Gillette Stadium, Foxborough",
  },
  {
    homeTeam: "Escocia", awayTeam: "Marruecos",
    phase: "groups", group: "C",
    scheduledDate: new Date("2026-06-19T22:00:00Z"),
    stadium: "Gillette Stadium, Foxborough",
  },
  {
    homeTeam: "Brasil", awayTeam: "Haití",
    phase: "groups", group: "C",
    scheduledDate: new Date("2026-06-20T00:30:00Z"),
    stadium: "Lincoln Financial Field, Philadelphia",
  },
  {
    homeTeam: "Escocia", awayTeam: "Brasil",
    phase: "groups", group: "C",
    scheduledDate: new Date("2026-06-24T22:00:00Z"),
    stadium: "Hard Rock Stadium, Miami",
  },
  {
    homeTeam: "Marruecos", awayTeam: "Haití",
    phase: "groups", group: "C",
    scheduledDate: new Date("2026-06-24T22:00:00Z"),
    stadium: "Mercedes-Benz Stadium, Atlanta",
  },

  // ─── GRUPO D: EE. UU. · Paraguay · Australia · Turquía ───────────────────
  {
    homeTeam: "EE. UU.", awayTeam: "Paraguay",
    phase: "groups", group: "D",
    scheduledDate: new Date("2026-06-13T01:00:00Z"),
    stadium: "SoFi Stadium, Los Ángeles",
  },
  {
    homeTeam: "Australia", awayTeam: "Turquía",
    phase: "groups", group: "D",
    scheduledDate: new Date("2026-06-14T04:00:00Z"),
    stadium: "BC Place, Vancouver",
  },
  {
    homeTeam: "EE. UU.", awayTeam: "Australia",
    phase: "groups", group: "D",
    scheduledDate: new Date("2026-06-19T19:00:00Z"),
    stadium: "Lumen Field, Seattle",
  },
  {
    homeTeam: "Turquía", awayTeam: "Paraguay",
    phase: "groups", group: "D",
    scheduledDate: new Date("2026-06-20T03:00:00Z"),
    stadium: "Levi's Stadium, Santa Clara",
  },
  {
    homeTeam: "Turquía", awayTeam: "EE. UU.",
    phase: "groups", group: "D",
    scheduledDate: new Date("2026-06-26T02:00:00Z"),
    stadium: "SoFi Stadium, Los Ángeles",
  },
  {
    homeTeam: "Paraguay", awayTeam: "Australia",
    phase: "groups", group: "D",
    scheduledDate: new Date("2026-06-26T02:00:00Z"),
    stadium: "Levi's Stadium, Santa Clara",
  },

  // ─── GRUPO E: Alemania · Curazao · Costa de Marfil · Ecuador ─────────────
  {
    homeTeam: "Alemania", awayTeam: "Curazao",
    phase: "groups", group: "E",
    scheduledDate: new Date("2026-06-14T17:00:00Z"),
    stadium: "NRG Stadium, Houston",
  },
  {
    homeTeam: "Costa de Marfil", awayTeam: "Ecuador",
    phase: "groups", group: "E",
    scheduledDate: new Date("2026-06-14T23:00:00Z"),
    stadium: "Lincoln Financial Field, Philadelphia",
  },
  {
    homeTeam: "Alemania", awayTeam: "Costa de Marfil",
    phase: "groups", group: "E",
    scheduledDate: new Date("2026-06-20T20:00:00Z"),
    stadium: "BMO Field, Toronto",
  },
  {
    homeTeam: "Ecuador", awayTeam: "Curazao",
    phase: "groups", group: "E",
    scheduledDate: new Date("2026-06-21T00:00:00Z"),
    stadium: "Arrowhead Stadium, Kansas City",
  },
  {
    homeTeam: "Curazao", awayTeam: "Costa de Marfil",
    phase: "groups", group: "E",
    scheduledDate: new Date("2026-06-25T20:00:00Z"),
    stadium: "Lincoln Financial Field, Philadelphia",
  },
  {
    homeTeam: "Ecuador", awayTeam: "Alemania",
    phase: "groups", group: "E",
    scheduledDate: new Date("2026-06-25T20:00:00Z"),
    stadium: "MetLife Stadium, East Rutherford",
  },

  // ─── GRUPO F: Países Bajos · Japón · Suecia · Túnez ─────────────────────
  {
    homeTeam: "Países Bajos", awayTeam: "Japón",
    phase: "groups", group: "F",
    scheduledDate: new Date("2026-06-14T20:00:00Z"),
    stadium: "AT&T Stadium, Arlington",
  },
  {
    homeTeam: "Suecia", awayTeam: "Túnez",
    phase: "groups", group: "F",
    scheduledDate: new Date("2026-06-15T02:00:00Z"),
    stadium: "Estadio BBVA, Monterrey",
  },
  {
    homeTeam: "Países Bajos", awayTeam: "Suecia",
    phase: "groups", group: "F",
    scheduledDate: new Date("2026-06-20T17:00:00Z"),
    stadium: "NRG Stadium, Houston",
  },
  {
    homeTeam: "Túnez", awayTeam: "Japón",
    phase: "groups", group: "F",
    scheduledDate: new Date("2026-06-21T04:00:00Z"),
    stadium: "Estadio BBVA, Monterrey",
  },
  {
    homeTeam: "Japón", awayTeam: "Suecia",
    phase: "groups", group: "F",
    scheduledDate: new Date("2026-06-25T23:00:00Z"),
    stadium: "AT&T Stadium, Arlington",
  },
  {
    homeTeam: "Túnez", awayTeam: "Países Bajos",
    phase: "groups", group: "F",
    scheduledDate: new Date("2026-06-25T23:00:00Z"),
    stadium: "Arrowhead Stadium, Kansas City",
  },

  // ─── GRUPO G: Bélgica · Egipto · RI de Irán · Nueva Zelanda ──────────────
  {
    homeTeam: "Bélgica", awayTeam: "Egipto",
    phase: "groups", group: "G",
    scheduledDate: new Date("2026-06-15T19:00:00Z"),
    stadium: "Lumen Field, Seattle",
  },
  {
    homeTeam: "RI de Irán", awayTeam: "Nueva Zelanda",
    phase: "groups", group: "G",
    scheduledDate: new Date("2026-06-16T01:00:00Z"),
    stadium: "SoFi Stadium, Los Ángeles",
  },
  {
    homeTeam: "Bélgica", awayTeam: "RI de Irán",
    phase: "groups", group: "G",
    scheduledDate: new Date("2026-06-21T19:00:00Z"),
    stadium: "SoFi Stadium, Los Ángeles",
  },
  {
    homeTeam: "Nueva Zelanda", awayTeam: "Egipto",
    phase: "groups", group: "G",
    scheduledDate: new Date("2026-06-22T01:00:00Z"),
    stadium: "BC Place, Vancouver",
  },
  {
    homeTeam: "Egipto", awayTeam: "RI de Irán",
    phase: "groups", group: "G",
    scheduledDate: new Date("2026-06-27T03:00:00Z"),
    stadium: "Lumen Field, Seattle",
  },
  {
    homeTeam: "Nueva Zelanda", awayTeam: "Bélgica",
    phase: "groups", group: "G",
    scheduledDate: new Date("2026-06-27T03:00:00Z"),
    stadium: "BC Place, Vancouver",
  },

  // ─── GRUPO H: España · Islas de Cabo Verde · Arabia Saudí · Uruguay ───────
  {
    homeTeam: "España", awayTeam: "Islas de Cabo Verde",
    phase: "groups", group: "H",
    scheduledDate: new Date("2026-06-15T16:00:00Z"),
    stadium: "Mercedes-Benz Stadium, Atlanta",
  },
  {
    homeTeam: "Arabia Saudí", awayTeam: "Uruguay",
    phase: "groups", group: "H",
    scheduledDate: new Date("2026-06-15T22:00:00Z"),
    stadium: "Hard Rock Stadium, Miami",
  },
  {
    homeTeam: "España", awayTeam: "Arabia Saudí",
    phase: "groups", group: "H",
    scheduledDate: new Date("2026-06-21T16:00:00Z"),
    stadium: "Mercedes-Benz Stadium, Atlanta",
  },
  {
    homeTeam: "Uruguay", awayTeam: "Islas de Cabo Verde",
    phase: "groups", group: "H",
    scheduledDate: new Date("2026-06-21T22:00:00Z"),
    stadium: "Hard Rock Stadium, Miami",
  },
  {
    homeTeam: "Islas de Cabo Verde", awayTeam: "Arabia Saudí",
    phase: "groups", group: "H",
    scheduledDate: new Date("2026-06-27T00:00:00Z"),
    stadium: "NRG Stadium, Houston",
  },
  {
    homeTeam: "Uruguay", awayTeam: "España",
    phase: "groups", group: "H",
    scheduledDate: new Date("2026-06-27T00:00:00Z"),
    stadium: "Estadio Akron, Guadalajara",
  },

  // ─── GRUPO I: Francia · Senegal · Irak · Noruega ─────────────────────────
  {
    homeTeam: "Francia", awayTeam: "Senegal",
    phase: "groups", group: "I",
    scheduledDate: new Date("2026-06-16T19:00:00Z"),
    stadium: "MetLife Stadium, East Rutherford",
  },
  {
    homeTeam: "Irak", awayTeam: "Noruega",
    phase: "groups", group: "I",
    scheduledDate: new Date("2026-06-16T22:00:00Z"),
    stadium: "Gillette Stadium, Foxborough",
  },
  {
    homeTeam: "Francia", awayTeam: "Irak",
    phase: "groups", group: "I",
    scheduledDate: new Date("2026-06-22T21:00:00Z"),
    stadium: "Lincoln Financial Field, Philadelphia",
  },
  {
    homeTeam: "Noruega", awayTeam: "Senegal",
    phase: "groups", group: "I",
    scheduledDate: new Date("2026-06-23T00:00:00Z"),
    stadium: "MetLife Stadium, East Rutherford",
  },
  {
    homeTeam: "Noruega", awayTeam: "Francia",
    phase: "groups", group: "I",
    scheduledDate: new Date("2026-06-26T19:00:00Z"),
    stadium: "Gillette Stadium, Foxborough",
  },
  {
    homeTeam: "Senegal", awayTeam: "Irak",
    phase: "groups", group: "I",
    scheduledDate: new Date("2026-06-26T19:00:00Z"),
    stadium: "BMO Field, Toronto",
  },

  // ─── GRUPO J: Argentina · Argelia · Austria · Jordania ───────────────────
  {
    homeTeam: "Argentina", awayTeam: "Argelia",
    phase: "groups", group: "J",
    scheduledDate: new Date("2026-06-17T01:00:00Z"),
    stadium: "Arrowhead Stadium, Kansas City",
  },
  {
    homeTeam: "Austria", awayTeam: "Jordania",
    phase: "groups", group: "J",
    scheduledDate: new Date("2026-06-17T04:00:00Z"),
    stadium: "Levi's Stadium, Santa Clara",
  },
  {
    homeTeam: "Argentina", awayTeam: "Austria",
    phase: "groups", group: "J",
    scheduledDate: new Date("2026-06-22T17:00:00Z"),
    stadium: "AT&T Stadium, Arlington",
  },
  {
    homeTeam: "Jordania", awayTeam: "Argelia",
    phase: "groups", group: "J",
    scheduledDate: new Date("2026-06-23T03:00:00Z"),
    stadium: "Levi's Stadium, Santa Clara",
  },
  {
    homeTeam: "Argelia", awayTeam: "Austria",
    phase: "groups", group: "J",
    scheduledDate: new Date("2026-06-28T02:00:00Z"),
    stadium: "Arrowhead Stadium, Kansas City",
  },
  {
    homeTeam: "Jordania", awayTeam: "Argentina",
    phase: "groups", group: "J",
    scheduledDate: new Date("2026-06-28T02:00:00Z"),
    stadium: "AT&T Stadium, Arlington",
  },

  // ─── GRUPO K: Portugal · RD Congo · Uzbekistán · Colombia ────────────────
  {
    homeTeam: "Portugal", awayTeam: "RD Congo",
    phase: "groups", group: "K",
    scheduledDate: new Date("2026-06-17T17:00:00Z"),
    stadium: "NRG Stadium, Houston",
  },
  {
    homeTeam: "Uzbekistán", awayTeam: "Colombia",
    phase: "groups", group: "K",
    scheduledDate: new Date("2026-06-18T02:00:00Z"),
    stadium: "Estadio Azteca, Ciudad de México",
  },
  {
    homeTeam: "Portugal", awayTeam: "Uzbekistán",
    phase: "groups", group: "K",
    scheduledDate: new Date("2026-06-23T17:00:00Z"),
    stadium: "NRG Stadium, Houston",
  },
  {
    homeTeam: "Colombia", awayTeam: "RD Congo",
    phase: "groups", group: "K",
    scheduledDate: new Date("2026-06-24T02:00:00Z"),
    stadium: "Estadio Akron, Guadalajara",
  },
  {
    homeTeam: "Colombia", awayTeam: "Portugal",
    phase: "groups", group: "K",
    scheduledDate: new Date("2026-06-27T23:30:00Z"),
    stadium: "Hard Rock Stadium, Miami",
  },
  {
    homeTeam: "RD Congo", awayTeam: "Uzbekistán",
    phase: "groups", group: "K",
    scheduledDate: new Date("2026-06-27T23:30:00Z"),
    stadium: "Mercedes-Benz Stadium, Atlanta",
  },

  // ─── GRUPO L: Inglaterra · Croacia · Ghana · Panamá ──────────────────────
  {
    homeTeam: "Inglaterra", awayTeam: "Croacia",
    phase: "groups", group: "L",
    scheduledDate: new Date("2026-06-17T20:00:00Z"),
    stadium: "AT&T Stadium, Arlington",
  },
  {
    homeTeam: "Ghana", awayTeam: "Panamá",
    phase: "groups", group: "L",
    scheduledDate: new Date("2026-06-17T23:00:00Z"),
    stadium: "BMO Field, Toronto",
  },
  {
    homeTeam: "Inglaterra", awayTeam: "Ghana",
    phase: "groups", group: "L",
    scheduledDate: new Date("2026-06-23T20:00:00Z"),
    stadium: "Gillette Stadium, Foxborough",
  },
  {
    homeTeam: "Panamá", awayTeam: "Croacia",
    phase: "groups", group: "L",
    scheduledDate: new Date("2026-06-23T23:00:00Z"),
    stadium: "BMO Field, Toronto",
  },
  {
    homeTeam: "Panamá", awayTeam: "Inglaterra",
    phase: "groups", group: "L",
    scheduledDate: new Date("2026-06-27T21:00:00Z"),
    stadium: "MetLife Stadium, East Rutherford",
  },
  {
    homeTeam: "Croacia", awayTeam: "Ghana",
    phase: "groups", group: "L",
    scheduledDate: new Date("2026-06-27T21:00:00Z"),
    stadium: "Lincoln Financial Field, Philadelphia",
  },
];

async function main() {
  console.log("🌱 Seeding database...");

  // Limpiar predicciones y partidos existentes para poder re-insertar
  await prisma.prediction.deleteMany({});
  await prisma.match.deleteMany({});
  console.log("🗑️  Partidos y predicciones anteriores eliminados");

  // Insertar los 72 partidos de fase de grupos
  for (const match of groupMatches) {
    await prisma.match.create({ data: match });
  }
  console.log(`✓ ${groupMatches.length} partidos de fase de grupos creados`);

  // Usuario de prueba
  const existingUser = await prisma.user.findUnique({
    where: { email: "test@example.com" },
  });

  if (!existingUser) {
    const passwordHash = await bcrypt.hash("Test1234", 10);
    const testUser = await prisma.user.create({
      data: { email: "test@example.com", username: "testuser", passwordHash },
    });
    await prisma.score.create({
      data: { userId: testUser.id, totalPoints: 0, matchesPredicted: 0, correctResults: 0 },
    });
    console.log("✓ Usuario de prueba: test@example.com / Test1234");
  }

  console.log("✅ Seeding completado!");
}

main()
  .catch((e) => {
    console.error("Error durante seeding:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
