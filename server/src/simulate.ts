/**
 * simulate.ts — Simulación completa del Mundial 2026
 *
 * Qué hace:
 *   1. Limpia resultados y predicciones anteriores
 *   2. Genera resultados aleatorios para los 72 partidos de grupos
 *   3. Crea predicciones aleatorias para todos los usuarios
 *   4. Calcula la tabla de cada grupo y determina los 32 clasificados
 *   5. Asigna equipos a los partidos eliminatorios y simula hasta la Final
 *   6. Recalcula todos los puntajes
 *   7. Imprime resumen
 *
 * Uso: npm run simulate
 */

import { PrismaClient } from "@prisma/client";
import { calculatePoints } from "./utils/scoring.js";

const prisma = new PrismaClient();

// ── Helpers ───────────────────────────────────────────────────────────────────

function weightedGoals(): number {
  const r = Math.random();
  if (r < 0.18) return 0;
  if (r < 0.50) return 1;
  if (r < 0.78) return 2;
  if (r < 0.92) return 3;
  if (r < 0.98) return 4;
  return 5;
}

function groupResult() {
  return { h: weightedGoals(), a: weightedGoals() };
}

// En eliminatorias no hay empate al 90' — si hay empate tiramos al azar
function knockoutResult() {
  let h = weightedGoals();
  let a = weightedGoals();
  while (h === a) { h = weightedGoals(); a = weightedGoals(); }
  return { h, a };
}

function randomPred() {
  // Predicción aleatoria, a veces acertada, a veces no
  const bias = Math.random();
  if (bias < 0.1) {
    // 10% chance de acertar exacto
    const r = groupResult();
    return { ph: r.h, pa: r.a, exact: true };
  }
  return { ph: weightedGoals(), pa: weightedGoals(), exact: false };
}

// ── Tipos ─────────────────────────────────────────────────────────────────────

interface Standing {
  team: string;
  group: string;
  pts: number;
  gd: number;
  gf: number;
}

// ── Calcular tabla de un grupo ────────────────────────────────────────────────

function buildStandings(
  matches: { homeTeam: string; awayTeam: string; homeGoals: number; awayGoals: number; group: string }[]
): Map<string, Standing[]> {
  const groups = new Map<string, Map<string, Standing>>();

  for (const m of matches) {
    const g = m.group;
    if (!groups.has(g)) groups.set(g, new Map());
    const map = groups.get(g)!;

    for (const team of [m.homeTeam, m.awayTeam]) {
      if (!map.has(team)) map.set(team, { team, group: g, pts: 0, gd: 0, gf: 0 });
    }

    const home = map.get(m.homeTeam)!;
    const away = map.get(m.awayTeam)!;
    const hg = m.homeGoals, ag = m.awayGoals;

    home.gf += hg; home.gd += hg - ag;
    away.gf += ag; away.gd += ag - hg;

    if (hg > ag) { home.pts += 3; }
    else if (hg < ag) { away.pts += 3; }
    else { home.pts += 1; away.pts += 1; }
  }

  const result = new Map<string, Standing[]>();
  for (const [g, map] of groups) {
    const sorted = [...map.values()].sort((a, b) =>
      b.pts - a.pts || b.gd - a.gd || b.gf - a.gf
    );
    result.set(g, sorted);
  }
  return result;
}

// ── Principal ─────────────────────────────────────────────────────────────────

async function main() {
  console.log("\n══════════════════════════════════════════");
  console.log("   SIMULACIÓN COMPLETA — MUNDIAL 2026");
  console.log("══════════════════════════════════════════\n");

  // ── 1. Limpiar simulación anterior ─────────────────────────────────────────
  console.log("🗑️  Limpiando resultados y predicciones anteriores...");
  await prisma.prediction.deleteMany({});
  await prisma.match.updateMany({
    data: { homeGoals: null, awayGoals: null },
  });
  // Resetear scores
  await prisma.score.updateMany({
    data: { totalPoints: 0, matchesPredicted: 0, correctResults: 0 },
  });
  // Resetear equipos de eliminatorias a "Por definir"
  await prisma.match.updateMany({
    where: { phase: { not: "groups" } },
    data: { homeTeam: "Por definir", awayTeam: "Por definir" },
  });
  console.log("   ✓ Listo\n");

  // ── 2. Obtener datos ────────────────────────────────────────────────────────
  const [groupMatches, users] = await Promise.all([
    prisma.match.findMany({
      where: { phase: "groups" },
      orderBy: { scheduledDate: "asc" },
    }),
    prisma.user.findMany({ where: { isAdmin: false }, select: { id: true, username: true } }),
  ]);

  if (users.length === 0) {
    console.log("⚠️  No hay usuarios no-admin en la BD. Registrate primero desde la app.");
    return;
  }

  console.log(`👥 Usuarios encontrados: ${users.map(u => u.username).join(", ")}\n`);

  // ── 3. Simular fase de grupos ───────────────────────────────────────────────
  console.log("⚽ FASE DE GRUPOS — simulando 72 partidos...\n");

  const groupResults: { homeTeam: string; awayTeam: string; homeGoals: number; awayGoals: number; group: string }[] = [];

  for (const match of groupMatches) {
    const { h, a } = groupResult();

    // Crear predicciones aleatorias para cada usuario
    for (const user of users) {
      const { ph, pa } = randomPred();
      const pred = await prisma.prediction.create({
        data: {
          userId: user.id,
          matchId: match.id,
          predictedHomeGoals: ph,
          predictedAwayGoals: pa,
        },
      });

      // Aplicar puntos inmediatamente
      const pts = calculatePoints(h, a, ph, pa);
      await prisma.prediction.update({ where: { id: pred.id }, data: { pointsEarned: pts } });
    }

    // Guardar resultado en BD
    await prisma.match.update({
      where: { id: match.id },
      data: { homeGoals: h, awayGoals: a },
    });

    groupResults.push({ homeTeam: match.homeTeam, awayTeam: match.awayTeam, homeGoals: h, awayGoals: a, group: match.group! });
  }

  // ── 4. Calcular tablas ──────────────────────────────────────────────────────
  const standings = buildStandings(groupResults);

  console.log("📊 TABLAS DE GRUPOS:\n");
  const groupOrder = "ABCDEFGHIJKL".split("");
  const qualifiedTop2: { pos: 1 | 2; team: string; group: string }[] = [];
  const thirdPlace: Standing[] = [];

  for (const g of groupOrder) {
    const table = standings.get(g) ?? [];
    const [p1, p2, p3, p4] = table;
    console.log(`  Grupo ${g}: 🥇 ${p1.team} (${p1.pts}pts) | 🥈 ${p2.team} (${p2.pts}pts) | ${p3.team} (${p3.pts}pts) | ${p4.team} (${p4.pts}pts)`);
    qualifiedTop2.push({ pos: 1, team: p1.team, group: g });
    qualifiedTop2.push({ pos: 2, team: p2.team, group: g });
    thirdPlace.push(p3);
  }

  // 8 mejores terceros
  const best8Third = thirdPlace
    .sort((a, b) => b.pts - a.pts || b.gd - a.gd || b.gf - a.gf)
    .slice(0, 8);

  console.log(`\n🏅 8 mejores terceros clasificados:`);
  console.log(`   ${best8Third.map(t => `${t.team} (Grp ${t.group}, ${t.pts}pts)`).join(" · ")}`);

  // ── 5. Simular Ronda de 32 ──────────────────────────────────────────────────
  console.log("\n\n🔵 RONDA DE 32 (16 partidos)\n");

  // Bracket: parejas de grupos para los 12 primeros partidos
  const bracketPairs: [string, string][] = [
    ["A", "C"], ["C", "A"],
    ["B", "D"], ["D", "B"],
    ["E", "G"], ["G", "E"],
    ["F", "H"], ["H", "F"],
    ["I", "K"], ["K", "I"],
    ["J", "L"], ["L", "J"],
  ];

  // Las 12 parejas de grupos + 4 partidos con los 8 mejores terceros
  const r32Teams: [string, string][] = bracketPairs.map(([gHome, gAway]) => {
    const home = qualifiedTop2.find(q => q.group === gHome && q.pos === 1)!;
    const away = qualifiedTop2.find(q => q.group === gAway && q.pos === 2)!;
    return [home.team, away.team];
  });

  // 4 partidos con los 8 mejores terceros entre sí
  for (let i = 0; i < 4; i++) {
    r32Teams.push([best8Third[i].team, best8Third[i + 4].team]);
  }

  const r32Winners = await simulateKnockoutRound("round32", r32Teams, users);

  // ── 6. Simular Octavos ──────────────────────────────────────────────────────
  console.log("\n🟡 OCTAVOS DE FINAL (8 partidos)\n");
  const r16Teams: [string, string][] = [];
  for (let i = 0; i < r32Winners.length; i += 2) {
    r16Teams.push([r32Winners[i], r32Winners[i + 1]]);
  }
  const r16Winners = await simulateKnockoutRound("round16", r16Teams, users);

  // ── 7. Simular Cuartos ──────────────────────────────────────────────────────
  console.log("\n🟠 CUARTOS DE FINAL (4 partidos)\n");
  const qfTeams: [string, string][] = [];
  for (let i = 0; i < r16Winners.length; i += 2) {
    qfTeams.push([r16Winners[i], r16Winners[i + 1]]);
  }
  const qfWinners = await simulateKnockoutRound("quarterfinals", qfTeams, users);

  // ── 8. Simular Semifinales ──────────────────────────────────────────────────
  console.log("\n🔴 SEMIFINALES (2 partidos)\n");
  const sfTeams: [string, string][] = [
    [qfWinners[0], qfWinners[1]],
    [qfWinners[2], qfWinners[3]],
  ];
  const sfResults = await simulateKnockoutRoundWithLosers("semifinals", sfTeams, users);
  const sfWinners = sfResults.map(r => r.winner);
  const sfLosers = sfResults.map(r => r.loser);

  // ── 9. Tercer puesto ────────────────────────────────────────────────────────
  console.log("\n⚪ TERCER Y CUARTO PUESTO\n");
  await simulateKnockoutRound("third_place", [[sfLosers[0], sfLosers[1]]], users);

  // ── 10. Final ───────────────────────────────────────────────────────────────
  console.log("\n🏆 FINAL\n");
  const finalWinners = await simulateKnockoutRound("final", [[sfWinners[0], sfWinners[1]]], users);
  const champion = finalWinners[0];

  // ── 11. Recalcular scores totales ───────────────────────────────────────────
  console.log("\n\n📊 Recalculando puntajes finales...");
  for (const user of users) {
    const [totalAgg, matchCount, correctCount] = await Promise.all([
      prisma.prediction.aggregate({ where: { userId: user.id }, _sum: { pointsEarned: true } }),
      prisma.prediction.count({ where: { userId: user.id } }),
      prisma.prediction.count({ where: { userId: user.id, pointsEarned: 10 } }),
    ]);
    await prisma.score.update({
      where: { userId: user.id },
      data: {
        totalPoints: totalAgg._sum.pointsEarned ?? 0,
        matchesPredicted: matchCount,
        correctResults: correctCount,
      },
    });
  }

  // ── 12. Resumen final ───────────────────────────────────────────────────────
  console.log("\n══════════════════════════════════════════");
  console.log("   RESUMEN FINAL");
  console.log("══════════════════════════════════════════");
  console.log(`\n🏆 CAMPEÓN DEL MUNDO: ${champion}\n`);

  console.log("🏅 RANKING DE USUARIOS:\n");
  const scores = await prisma.score.findMany({
    where: { user: { isAdmin: false } },
    include: { user: { select: { username: true } } },
    orderBy: { totalPoints: "desc" },
  });

  scores.forEach((s, i) => {
    const medal = i === 0 ? "🥇" : i === 1 ? "🥈" : i === 2 ? "🥉" : `  ${i + 1}.`;
    console.log(`  ${medal} ${s.user.username.padEnd(20)} ${s.totalPoints} pts  |  ${s.matchesPredicted} predicciones  |  ${s.correctResults} exactas`);
  });

  console.log("\n══════════════════════════════════════════\n");
}

// ── Helpers de fases eliminatorias ───────────────────────────────────────────

async function simulateKnockoutRound(
  phase: string,
  teams: [string, string][],
  users: { id: string; username: string }[]
): Promise<string[]> {
  const results = await simulateKnockoutRoundWithLosers(phase, teams, users);
  return results.map(r => r.winner);
}

async function simulateKnockoutRoundWithLosers(
  phase: string,
  teams: [string, string][],
  users: { id: string; username: string }[]
): Promise<{ winner: string; loser: string }[]> {
  const phaseMatches = await prisma.match.findMany({
    where: { phase },
    orderBy: { scheduledDate: "asc" },
  });

  const results: { winner: string; loser: string }[] = [];

  for (let i = 0; i < teams.length; i++) {
    const [homeTeam, awayTeam] = teams[i];
    let match = phaseMatches[i];
    if (!match) {
      console.warn(`  ⚠️  No hay slot en BD para partido ${i + 1} de fase ${phase}. Creando registro...`);
      match = await prisma.match.create({
        data: {
          homeTeam: "Por definir",
          awayTeam: "Por definir",
          scheduledDate: new Date(),
          phase,
        },
      });
    }

    const { h, a } = knockoutResult();

    // Actualizar equipos y resultado
    await prisma.match.update({
      where: { id: match.id },
      data: { homeTeam, awayTeam, homeGoals: h, awayGoals: a },
    });

    // Predicciones de usuarios
    for (const user of users) {
      const { ph, pa } = randomPred();
      const pred = await prisma.prediction.create({
        data: { userId: user.id, matchId: match.id, predictedHomeGoals: ph, predictedAwayGoals: pa },
      });
      const pts = calculatePoints(h, a, ph, pa);
      await prisma.prediction.update({ where: { id: pred.id }, data: { pointsEarned: pts } });
    }

    const winner = h > a ? homeTeam : awayTeam;
    const loser = h > a ? awayTeam : homeTeam;
    console.log(`  ${homeTeam} ${h}–${a} ${awayTeam}  → avanza: ${winner}`);
    results.push({ winner, loser });
  }

  return results;
}

main()
  .catch((e) => { console.error(e); process.exit(1); })
  .finally(() => prisma.$disconnect());
