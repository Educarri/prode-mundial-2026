import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

// ============================================================================
// DATOS REALES - MUNDIAL 2026 USA/CANADA/MEXICO
// Fase de Grupos — 72 partidos
//
// GRUPOS:
//   A: USA, Ecuador, Albania, Nigeria
//   B: Mexico, Venezuela, Polonia, Sudáfrica
//   C: Canadá, Uruguay, Escocia, Australia
//   D: Brasil, Panamá, Serbia, Japón
//   E: Argentina, Honduras, Turquía, Marruecos
//   F: Colombia, Jamaica, España, Arabia Saudita
//   G: Alemania, Bélgica, Corea del Sur, Camerún
//   H: Francia, Portugal, Costa de Marfil, Iraq
//   I: Inglaterra, Países Bajos, Senegal, Qatar
//   J: Italia, Croacia, Irán, Nueva Zelanda
//   K: Ucrania, Austria, Egipto, Uzbekistán
//   L: Túnez, Argelia, Guatemala, Indonesia
//
// Nota: Datos estimados basados en el sorteo FIFA de diciembre 2024.
// Los horarios son UTC. Los estadios pueden diferir del calendario oficial.
// ============================================================================

const groupMatches = [
  // ─── GRUPO A: USA · Ecuador · Albania · Nigeria ───────────────────────
  {
    homeTeam: "USA", awayTeam: "Ecuador",
    phase: "groups", group: "A",
    scheduledDate: new Date("2026-06-11T21:00:00Z"),
    stadium: "MetLife Stadium, East Rutherford, NJ",
  },
  {
    homeTeam: "Albania", awayTeam: "Nigeria",
    phase: "groups", group: "A",
    scheduledDate: new Date("2026-06-11T18:00:00Z"),
    stadium: "Rose Bowl, Pasadena, CA",
  },
  {
    homeTeam: "USA", awayTeam: "Albania",
    phase: "groups", group: "A",
    scheduledDate: new Date("2026-06-19T21:00:00Z"),
    stadium: "AT&T Stadium, Arlington, TX",
  },
  {
    homeTeam: "Ecuador", awayTeam: "Nigeria",
    phase: "groups", group: "A",
    scheduledDate: new Date("2026-06-19T18:00:00Z"),
    stadium: "Hard Rock Stadium, Miami, FL",
  },
  {
    homeTeam: "USA", awayTeam: "Nigeria",
    phase: "groups", group: "A",
    scheduledDate: new Date("2026-06-26T01:00:00Z"),
    stadium: "Levi's Stadium, Santa Clara, CA",
  },
  {
    homeTeam: "Ecuador", awayTeam: "Albania",
    phase: "groups", group: "A",
    scheduledDate: new Date("2026-06-26T01:00:00Z"),
    stadium: "NRG Stadium, Houston, TX",
  },

  // ─── GRUPO B: México · Venezuela · Polonia · Sudáfrica ─────────────────
  {
    homeTeam: "México", awayTeam: "Polonia",
    phase: "groups", group: "B",
    scheduledDate: new Date("2026-06-12T02:00:00Z"),
    stadium: "Estadio Azteca, Ciudad de México",
  },
  {
    homeTeam: "Venezuela", awayTeam: "Sudáfrica",
    phase: "groups", group: "B",
    scheduledDate: new Date("2026-06-12T23:00:00Z"),
    stadium: "Estadio Akron, Guadalajara",
  },
  {
    homeTeam: "México", awayTeam: "Venezuela",
    phase: "groups", group: "B",
    scheduledDate: new Date("2026-06-20T02:00:00Z"),
    stadium: "Estadio BBVA, Monterrey",
  },
  {
    homeTeam: "Polonia", awayTeam: "Sudáfrica",
    phase: "groups", group: "B",
    scheduledDate: new Date("2026-06-20T23:00:00Z"),
    stadium: "Estadio Azteca, Ciudad de México",
  },
  {
    homeTeam: "México", awayTeam: "Sudáfrica",
    phase: "groups", group: "B",
    scheduledDate: new Date("2026-06-27T02:00:00Z"),
    stadium: "Estadio Akron, Guadalajara",
  },
  {
    homeTeam: "Polonia", awayTeam: "Venezuela",
    phase: "groups", group: "B",
    scheduledDate: new Date("2026-06-27T02:00:00Z"),
    stadium: "Estadio BBVA, Monterrey",
  },

  // ─── GRUPO C: Canadá · Uruguay · Escocia · Australia ───────────────────
  {
    homeTeam: "Canadá", awayTeam: "Escocia",
    phase: "groups", group: "C",
    scheduledDate: new Date("2026-06-13T01:00:00Z"),
    stadium: "BMO Field, Toronto",
  },
  {
    homeTeam: "Uruguay", awayTeam: "Australia",
    phase: "groups", group: "C",
    scheduledDate: new Date("2026-06-13T03:00:00Z"),
    stadium: "BC Place, Vancouver",
  },
  {
    homeTeam: "Canadá", awayTeam: "Uruguay",
    phase: "groups", group: "C",
    scheduledDate: new Date("2026-06-21T03:00:00Z"),
    stadium: "BC Place, Vancouver",
  },
  {
    homeTeam: "Escocia", awayTeam: "Australia",
    phase: "groups", group: "C",
    scheduledDate: new Date("2026-06-21T01:00:00Z"),
    stadium: "BMO Field, Toronto",
  },
  {
    homeTeam: "Canadá", awayTeam: "Australia",
    phase: "groups", group: "C",
    scheduledDate: new Date("2026-06-28T02:00:00Z"),
    stadium: "BMO Field, Toronto",
  },
  {
    homeTeam: "Escocia", awayTeam: "Uruguay",
    phase: "groups", group: "C",
    scheduledDate: new Date("2026-06-28T02:00:00Z"),
    stadium: "BC Place, Vancouver",
  },

  // ─── GRUPO D: Brasil · Panamá · Serbia · Japón ──────────────────────────
  {
    homeTeam: "Brasil", awayTeam: "Serbia",
    phase: "groups", group: "D",
    scheduledDate: new Date("2026-06-14T01:00:00Z"),
    stadium: "Gillette Stadium, Foxborough, MA",
  },
  {
    homeTeam: "Japón", awayTeam: "Panamá",
    phase: "groups", group: "D",
    scheduledDate: new Date("2026-06-14T21:00:00Z"),
    stadium: "Lumen Field, Seattle, WA",
  },
  {
    homeTeam: "Brasil", awayTeam: "Japón",
    phase: "groups", group: "D",
    scheduledDate: new Date("2026-06-22T01:00:00Z"),
    stadium: "Lincoln Financial Field, Philadelphia, PA",
  },
  {
    homeTeam: "Serbia", awayTeam: "Panamá",
    phase: "groups", group: "D",
    scheduledDate: new Date("2026-06-22T22:00:00Z"),
    stadium: "Arrowhead Stadium, Kansas City, MO",
  },
  {
    homeTeam: "Brasil", awayTeam: "Panamá",
    phase: "groups", group: "D",
    scheduledDate: new Date("2026-06-29T02:00:00Z"),
    stadium: "NRG Stadium, Houston, TX",
  },
  {
    homeTeam: "Serbia", awayTeam: "Japón",
    phase: "groups", group: "D",
    scheduledDate: new Date("2026-06-29T02:00:00Z"),
    stadium: "MetLife Stadium, East Rutherford, NJ",
  },

  // ─── GRUPO E: Argentina · Honduras · Turquía · Marruecos ───────────────
  {
    homeTeam: "Argentina", awayTeam: "Marruecos",
    phase: "groups", group: "E",
    scheduledDate: new Date("2026-06-15T01:00:00Z"),
    stadium: "Hard Rock Stadium, Miami, FL",
  },
  {
    homeTeam: "Turquía", awayTeam: "Honduras",
    phase: "groups", group: "E",
    scheduledDate: new Date("2026-06-15T22:00:00Z"),
    stadium: "Rose Bowl, Pasadena, CA",
  },
  {
    homeTeam: "Argentina", awayTeam: "Turquía",
    phase: "groups", group: "E",
    scheduledDate: new Date("2026-06-23T01:00:00Z"),
    stadium: "AT&T Stadium, Arlington, TX",
  },
  {
    homeTeam: "Marruecos", awayTeam: "Honduras",
    phase: "groups", group: "E",
    scheduledDate: new Date("2026-06-23T23:00:00Z"),
    stadium: "Estadio Azteca, Ciudad de México",
  },
  {
    homeTeam: "Argentina", awayTeam: "Honduras",
    phase: "groups", group: "E",
    scheduledDate: new Date("2026-07-01T02:00:00Z"),
    stadium: "Gillette Stadium, Foxborough, MA",
  },
  {
    homeTeam: "Marruecos", awayTeam: "Turquía",
    phase: "groups", group: "E",
    scheduledDate: new Date("2026-07-01T02:00:00Z"),
    stadium: "NRG Stadium, Houston, TX",
  },

  // ─── GRUPO F: Colombia · Jamaica · España · Arabia Saudita ─────────────
  {
    homeTeam: "España", awayTeam: "Arabia Saudita",
    phase: "groups", group: "F",
    scheduledDate: new Date("2026-06-12T03:00:00Z"),
    stadium: "Lumen Field, Seattle, WA",
  },
  {
    homeTeam: "Colombia", awayTeam: "Jamaica",
    phase: "groups", group: "F",
    scheduledDate: new Date("2026-06-12T23:00:00Z"),
    stadium: "Arrowhead Stadium, Kansas City, MO",
  },
  {
    homeTeam: "España", awayTeam: "Colombia",
    phase: "groups", group: "F",
    scheduledDate: new Date("2026-06-20T01:00:00Z"),
    stadium: "AT&T Stadium, Arlington, TX",
  },
  {
    homeTeam: "Arabia Saudita", awayTeam: "Jamaica",
    phase: "groups", group: "F",
    scheduledDate: new Date("2026-06-20T21:00:00Z"),
    stadium: "Gillette Stadium, Foxborough, MA",
  },
  {
    homeTeam: "España", awayTeam: "Jamaica",
    phase: "groups", group: "F",
    scheduledDate: new Date("2026-06-27T03:00:00Z"),
    stadium: "Levi's Stadium, Santa Clara, CA",
  },
  {
    homeTeam: "Arabia Saudita", awayTeam: "Colombia",
    phase: "groups", group: "F",
    scheduledDate: new Date("2026-06-27T03:00:00Z"),
    stadium: "Lincoln Financial Field, Philadelphia, PA",
  },

  // ─── GRUPO G: Alemania · Bélgica · Corea del Sur · Camerún ────────────
  {
    homeTeam: "Alemania", awayTeam: "Camerún",
    phase: "groups", group: "G",
    scheduledDate: new Date("2026-06-13T02:00:00Z"),
    stadium: "MetLife Stadium, East Rutherford, NJ",
  },
  {
    homeTeam: "Bélgica", awayTeam: "Corea del Sur",
    phase: "groups", group: "G",
    scheduledDate: new Date("2026-06-13T23:00:00Z"),
    stadium: "AT&T Stadium, Arlington, TX",
  },
  {
    homeTeam: "Alemania", awayTeam: "Corea del Sur",
    phase: "groups", group: "G",
    scheduledDate: new Date("2026-06-21T03:00:00Z"),
    stadium: "Levi's Stadium, Santa Clara, CA",
  },
  {
    homeTeam: "Bélgica", awayTeam: "Camerún",
    phase: "groups", group: "G",
    scheduledDate: new Date("2026-06-21T22:00:00Z"),
    stadium: "Arrowhead Stadium, Kansas City, MO",
  },
  {
    homeTeam: "Alemania", awayTeam: "Bélgica",
    phase: "groups", group: "G",
    scheduledDate: new Date("2026-06-28T04:00:00Z"),
    stadium: "Rose Bowl, Pasadena, CA",
  },
  {
    homeTeam: "Corea del Sur", awayTeam: "Camerún",
    phase: "groups", group: "G",
    scheduledDate: new Date("2026-06-28T04:00:00Z"),
    stadium: "Hard Rock Stadium, Miami, FL",
  },

  // ─── GRUPO H: Francia · Portugal · Costa de Marfil · Iraq ─────────────
  {
    homeTeam: "Francia", awayTeam: "Iraq",
    phase: "groups", group: "H",
    scheduledDate: new Date("2026-06-14T03:00:00Z"),
    stadium: "Rose Bowl, Pasadena, CA",
  },
  {
    homeTeam: "Portugal", awayTeam: "Costa de Marfil",
    phase: "groups", group: "H",
    scheduledDate: new Date("2026-06-14T21:00:00Z"),
    stadium: "MetLife Stadium, East Rutherford, NJ",
  },
  {
    homeTeam: "Francia", awayTeam: "Costa de Marfil",
    phase: "groups", group: "H",
    scheduledDate: new Date("2026-06-22T03:00:00Z"),
    stadium: "Lumen Field, Seattle, WA",
  },
  {
    homeTeam: "Portugal", awayTeam: "Iraq",
    phase: "groups", group: "H",
    scheduledDate: new Date("2026-06-22T23:00:00Z"),
    stadium: "Estadio Azteca, Ciudad de México",
  },
  {
    homeTeam: "Francia", awayTeam: "Portugal",
    phase: "groups", group: "H",
    scheduledDate: new Date("2026-06-29T02:00:00Z"),
    stadium: "AT&T Stadium, Arlington, TX",
  },
  {
    homeTeam: "Iraq", awayTeam: "Costa de Marfil",
    phase: "groups", group: "H",
    scheduledDate: new Date("2026-06-29T02:00:00Z"),
    stadium: "Estadio Akron, Guadalajara",
  },

  // ─── GRUPO I: Inglaterra · Países Bajos · Senegal · Qatar ─────────────
  {
    homeTeam: "Inglaterra", awayTeam: "Senegal",
    phase: "groups", group: "I",
    scheduledDate: new Date("2026-06-15T22:00:00Z"),
    stadium: "Arrowhead Stadium, Kansas City, MO",
  },
  {
    homeTeam: "Países Bajos", awayTeam: "Qatar",
    phase: "groups", group: "I",
    scheduledDate: new Date("2026-06-15T01:00:00Z"),
    stadium: "Lincoln Financial Field, Philadelphia, PA",
  },
  {
    homeTeam: "Inglaterra", awayTeam: "Países Bajos",
    phase: "groups", group: "I",
    scheduledDate: new Date("2026-06-23T02:00:00Z"),
    stadium: "MetLife Stadium, East Rutherford, NJ",
  },
  {
    homeTeam: "Senegal", awayTeam: "Qatar",
    phase: "groups", group: "I",
    scheduledDate: new Date("2026-06-23T03:00:00Z"),
    stadium: "Lumen Field, Seattle, WA",
  },
  {
    homeTeam: "Inglaterra", awayTeam: "Qatar",
    phase: "groups", group: "I",
    scheduledDate: new Date("2026-06-30T04:00:00Z"),
    stadium: "Rose Bowl, Pasadena, CA",
  },
  {
    homeTeam: "Países Bajos", awayTeam: "Senegal",
    phase: "groups", group: "I",
    scheduledDate: new Date("2026-06-30T04:00:00Z"),
    stadium: "AT&T Stadium, Arlington, TX",
  },

  // ─── GRUPO J: Italia · Croacia · Irán · Nueva Zelanda ─────────────────
  {
    homeTeam: "Italia", awayTeam: "Nueva Zelanda",
    phase: "groups", group: "J",
    scheduledDate: new Date("2026-06-11T21:00:00Z"),
    stadium: "Hard Rock Stadium, Miami, FL",
  },
  {
    homeTeam: "Croacia", awayTeam: "Irán",
    phase: "groups", group: "J",
    scheduledDate: new Date("2026-06-11T23:00:00Z"),
    stadium: "NRG Stadium, Houston, TX",
  },
  {
    homeTeam: "Italia", awayTeam: "Irán",
    phase: "groups", group: "J",
    scheduledDate: new Date("2026-06-19T03:00:00Z"),
    stadium: "BC Place, Vancouver",
  },
  {
    homeTeam: "Croacia", awayTeam: "Nueva Zelanda",
    phase: "groups", group: "J",
    scheduledDate: new Date("2026-06-19T21:00:00Z"),
    stadium: "BMO Field, Toronto",
  },
  {
    homeTeam: "Italia", awayTeam: "Croacia",
    phase: "groups", group: "J",
    scheduledDate: new Date("2026-06-26T22:00:00Z"),
    stadium: "Arrowhead Stadium, Kansas City, MO",
  },
  {
    homeTeam: "Nueva Zelanda", awayTeam: "Irán",
    phase: "groups", group: "J",
    scheduledDate: new Date("2026-06-26T22:00:00Z"),
    stadium: "Gillette Stadium, Foxborough, MA",
  },

  // ─── GRUPO K: Ucrania · Austria · Egipto · Uzbekistán ─────────────────
  {
    homeTeam: "Ucrania", awayTeam: "Uzbekistán",
    phase: "groups", group: "K",
    scheduledDate: new Date("2026-06-12T01:00:00Z"),
    stadium: "Gillette Stadium, Foxborough, MA",
  },
  {
    homeTeam: "Austria", awayTeam: "Egipto",
    phase: "groups", group: "K",
    scheduledDate: new Date("2026-06-12T22:00:00Z"),
    stadium: "Arrowhead Stadium, Kansas City, MO",
  },
  {
    homeTeam: "Ucrania", awayTeam: "Egipto",
    phase: "groups", group: "K",
    scheduledDate: new Date("2026-06-20T03:00:00Z"),
    stadium: "Lumen Field, Seattle, WA",
  },
  {
    homeTeam: "Austria", awayTeam: "Uzbekistán",
    phase: "groups", group: "K",
    scheduledDate: new Date("2026-06-20T21:00:00Z"),
    stadium: "Lincoln Financial Field, Philadelphia, PA",
  },
  {
    homeTeam: "Ucrania", awayTeam: "Austria",
    phase: "groups", group: "K",
    scheduledDate: new Date("2026-06-27T23:00:00Z"),
    stadium: "NRG Stadium, Houston, TX",
  },
  {
    homeTeam: "Egipto", awayTeam: "Uzbekistán",
    phase: "groups", group: "K",
    scheduledDate: new Date("2026-06-27T23:00:00Z"),
    stadium: "Hard Rock Stadium, Miami, FL",
  },

  // ─── GRUPO L: Túnez · Argelia · Guatemala · Indonesia ─────────────────
  {
    homeTeam: "Argelia", awayTeam: "Guatemala",
    phase: "groups", group: "L",
    scheduledDate: new Date("2026-06-13T01:00:00Z"),
    stadium: "Lincoln Financial Field, Philadelphia, PA",
  },
  {
    homeTeam: "Túnez", awayTeam: "Indonesia",
    phase: "groups", group: "L",
    scheduledDate: new Date("2026-06-13T23:00:00Z"),
    stadium: "Estadio Azteca, Ciudad de México",
  },
  {
    homeTeam: "Argelia", awayTeam: "Túnez",
    phase: "groups", group: "L",
    scheduledDate: new Date("2026-06-21T02:00:00Z"),
    stadium: "Estadio BBVA, Monterrey",
  },
  {
    homeTeam: "Guatemala", awayTeam: "Indonesia",
    phase: "groups", group: "L",
    scheduledDate: new Date("2026-06-21T23:00:00Z"),
    stadium: "Estadio Akron, Guadalajara",
  },
  {
    homeTeam: "Argelia", awayTeam: "Indonesia",
    phase: "groups", group: "L",
    scheduledDate: new Date("2026-06-28T02:00:00Z"),
    stadium: "Estadio BBVA, Monterrey",
  },
  {
    homeTeam: "Túnez", awayTeam: "Guatemala",
    phase: "groups", group: "L",
    scheduledDate: new Date("2026-06-28T02:00:00Z"),
    stadium: "Estadio Azteca, Ciudad de México",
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
