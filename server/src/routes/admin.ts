import { Router, Request, Response, NextFunction } from "express";
import { z } from "zod";
import { prisma } from "../lib/prisma.js";
import { authenticateToken } from "../middleware/auth.js";
import { recalculateMatchScores, calculatePoints } from "../utils/scoring.js";
import { fetchWorldCupFixtures, isConfigured, isFinished, ROUND_TO_PHASE } from "../services/sportsApi.js";

const router = Router();

// â”€â”€ Middleware: solo admins â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€

async function requireAdmin(req: Request, res: Response, next: NextFunction) {
  const user = await prisma.user.findUnique({ where: { id: req.userId! } });
  if (!user?.isAdmin) return res.status(403).json({ error: "Acceso restringido a administradores" });
  next();
}

const adminGuard = [authenticateToken, requireAdmin];

// â”€â”€ GET /api/admin/status â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€

router.get("/status", ...adminGuard, async (req: Request, res: Response) => {
  const [totalMatches, playedMatches, totalUsers, totalPredictions] = await Promise.all([
    prisma.match.count(),
    prisma.match.count({ where: { homeGoals: { not: null } } }),
    prisma.user.count({ where: { isAdmin: false } }),
    prisma.prediction.count(),
  ]);

  res.json({
    apiConfigured: isConfigured(),
    stats: {
      totalMatches,
      playedMatches,
      pendingMatches: totalMatches - playedMatches,
      totalUsers,
      totalPredictions,
    },
  });
});

// â”€â”€ GET /api/admin/matches â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€

router.get("/matches", ...adminGuard, async (req: Request, res: Response) => {
  const { phase, group } = req.query;
  const where: any = {};
  if (phase) where.phase = String(phase);
  if (group) where.group = String(group);

  const matches = await prisma.match.findMany({
    where,
    orderBy: { scheduledDate: "asc" },
    include: { _count: { select: { predictions: true } } },
  });

  res.json({
    matches: matches.map((m) => ({
      id: m.id,
      homeTeam: m.homeTeam,
      awayTeam: m.awayTeam,
      scheduledDate: m.scheduledDate,
      phase: m.phase,
      group: m.group,
      stadium: m.stadium,
      homeGoals: m.homeGoals,
      awayGoals: m.awayGoals,
      penaltyWinner: m.penaltyWinner,
      isPlayed: m.homeGoals !== null,
      predictionCount: m._count.predictions,
    })),
  });
});

// â”€â”€ POST /api/admin/sync â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€

router.post("/sync", ...adminGuard, async (req: Request, res: Response) => {
  if (!isConfigured()) {
    return res.status(400).json({ error: "RAPIDAPI_KEY no configurada en el servidor" });
  }

  try {
    const fixtures = await fetchWorldCupFixtures();
    const finished = fixtures.filter(
      (f) => isFinished(f.status) && f.homeGoals !== null && f.awayGoals !== null
    );

    type SyncResult = {
      status: "updated" | "unchanged" | "not_found";
      homeTeam: string;
      awayTeam: string;
      score?: string;
      reason?: string;
    };
    const results: SyncResult[] = [];

    for (const fixture of finished) {
      const fixtureDate = new Date(fixture.date);
      const dayStart = new Date(Date.UTC(fixtureDate.getUTCFullYear(), fixtureDate.getUTCMonth(), fixtureDate.getUTCDate(), 0, 0, 0));
      const dayEnd = new Date(Date.UTC(fixtureDate.getUTCFullYear(), fixtureDate.getUTCMonth(), fixtureDate.getUTCDate(), 23, 59, 59));

      const match = await prisma.match.findFirst({
        where: {
          homeTeam: fixture.homeTeam,
          awayTeam: fixture.awayTeam,
          scheduledDate: { gte: dayStart, lte: dayEnd },
        },
      });

      if (!match) {
        results.push({ status: "not_found", homeTeam: fixture.homeTeam, awayTeam: fixture.awayTeam, reason: "No en BD" });
        continue;
      }

      const score = `${fixture.homeGoals}-${fixture.awayGoals}`;

      if (match.homeGoals === fixture.homeGoals && match.awayGoals === fixture.awayGoals) {
        results.push({ status: "unchanged", homeTeam: fixture.homeTeam, awayTeam: fixture.awayTeam, score });
        continue;
      }

      await prisma.match.update({
        where: { id: match.id },
        data: { homeGoals: fixture.homeGoals, awayGoals: fixture.awayGoals! },
      });
      await recalculateMatchScores(prisma, match.id, fixture.homeGoals!, fixture.awayGoals!, match.penaltyWinner);

      results.push({ status: "updated", homeTeam: fixture.homeTeam, awayTeam: fixture.awayTeam, score });
    }

    res.json({
      syncedAt: new Date().toISOString(),
      updated: results.filter((r) => r.status === "updated").length,
      unchanged: results.filter((r) => r.status === "unchanged").length,
      notFound: results.filter((r) => r.status === "not_found").length,
      totalFinished: finished.length,
      results,
    });
  } catch (err: any) {
    console.error("Admin sync error:", err);
    res.status(500).json({ error: err.message ?? "Error al sincronizar con API-Football" });
  }
});

// â”€â”€ PATCH /api/admin/matches/:id â€” carga manual de resultado â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€

const resultSchema = z.object({
  homeGoals: z.number().int().min(0).max(30),
  awayGoals: z.number().int().min(0).max(30),
  penaltyWinner: z.enum(["home", "away"]).nullable().optional(),
});

router.patch("/matches/:id", ...adminGuard, async (req: Request, res: Response) => {
  const { id } = req.params;
  const parsed = resultSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: "homeGoals y awayGoals deben ser enteros â‰¥ 0" });
  }
  const { homeGoals, awayGoals, penaltyWinner } = parsed.data;

  const match = await prisma.match.findUnique({ where: { id } });
  if (!match) return res.status(404).json({ error: "Partido no encontrado" });

  // penaltyWinner solo aplica en fases eliminatorias con empate
  const pw = match.group === null && homeGoals === awayGoals ? (penaltyWinner ?? null) : null;

  await prisma.match.update({ where: { id }, data: { homeGoals, awayGoals, penaltyWinner: pw } });
  const recalculated = await recalculateMatchScores(prisma, id, homeGoals, awayGoals, pw);

  res.json({
    message: "Resultado actualizado",
    match: { homeTeam: match.homeTeam, awayTeam: match.awayTeam, homeGoals, awayGoals, penaltyWinner: pw },
    predictionsRecalculated: recalculated,
  });
});

// â”€â”€ PATCH /api/admin/matches/:id/teams â€” editar nombres de equipos â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€

const teamsSchema = z.object({
  homeTeam: z.string().min(1).max(60),
  awayTeam: z.string().min(1).max(60),
});

router.patch("/matches/:id/teams", ...adminGuard, async (req: Request, res: Response) => {
  const { id } = req.params;
  const parsed = teamsSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: "homeTeam y awayTeam son requeridos" });
  }
  const match = await prisma.match.findUnique({ where: { id } });
  if (!match) return res.status(404).json({ error: "Partido no encontrado" });

  const updated = await prisma.match.update({
    where: { id },
    data: { homeTeam: parsed.data.homeTeam, awayTeam: parsed.data.awayTeam },
  });
  res.json({ message: "Equipos actualizados", match: updated });
});

// â”€â”€ DELETE /api/admin/matches/:id/result â€” borrar resultado â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€

router.delete("/matches/:id/result", ...adminGuard, async (req: Request, res: Response) => {
  const { id } = req.params;
  const match = await prisma.match.findUnique({ where: { id } });
  if (!match) return res.status(404).json({ error: "Partido no encontrado" });

  await prisma.match.update({ where: { id }, data: { homeGoals: null, awayGoals: null } });
  res.json({ message: "Resultado eliminado" });
});

// ── GET /api/admin/users ─────────────────────────────────────────────────────

router.get("/users", ...adminGuard, async (req: Request, res: Response) => {
  try {
    const users = await prisma.user.findMany({
      orderBy: [{ isAdmin: "desc" }, { createdAt: "asc" }],
      include: { score: true },
    });
    res.json({
      users: users.map((u) => ({
        id: u.id,
        username: u.username,
        email: u.email,
        isAdmin: u.isAdmin,
        createdAt: u.createdAt,
        totalPoints: u.score?.totalPoints ?? 0,
        matchesPredicted: u.score?.matchesPredicted ?? 0,
        accuracy:
          (u.score?.matchesPredicted ?? 0) > 0
            ? (((u.score?.correctResults ?? 0) / (u.score?.matchesPredicted ?? 1)) * 100).toFixed(1)
            : "0",
      })),
    });
  } catch (error) {
    console.error("Error en GET /admin/users:", error);
    res.status(500).json({ error: "Error al obtener usuarios" });
  }
});

// ── PATCH /api/admin/users/:id/role ─────────────────────────────────────────

router.patch("/users/:id/role", ...adminGuard, async (req: Request, res: Response) => {
  const { id } = req.params;
  const { isAdmin } = req.body;
  if (typeof isAdmin !== "boolean") {
    return res.status(400).json({ error: "isAdmin debe ser boolean" });
  }
  if (id === req.userId) {
    return res.status(400).json({ error: "No podés cambiarte el rol a vos mismo" });
  }
  try {
    const updated = await prisma.user.update({ where: { id }, data: { isAdmin } });
    res.json({ id: updated.id, username: updated.username, isAdmin: updated.isAdmin });
  } catch {
    res.status(404).json({ error: "Usuario no encontrado" });
  }
});

// ── POST /api/admin/recalculate-all ─────────────────────────────────────────

router.post("/recalculate-all", ...adminGuard, async (req: Request, res: Response) => {
  try {
    const playedMatches = await prisma.match.findMany({ where: { homeGoals: { not: null } } });

    for (const match of playedMatches) {
      const predictions = await prisma.prediction.findMany({ where: { matchId: match.id } });
      if (predictions.length === 0) continue;
      await prisma.$transaction(
        predictions.map((pred) =>
          prisma.prediction.update({
            where: { id: pred.id },
            data: {
              pointsEarned: calculatePoints(
                match.homeGoals!,
                match.awayGoals!,
                pred.predictedHomeGoals,
                pred.predictedAwayGoals,
                match.penaltyWinner,
                pred.penaltyPick,
              ),
            },
          })
        )
      );
    }

    const users = await prisma.user.findMany({ select: { id: true } });
    await Promise.all(
      users.map(async ({ id: userId }) => {
        const [totalAgg, matchesPredicted, correctResults] = await Promise.all([
          prisma.prediction.aggregate({ where: { userId }, _sum: { pointsEarned: true } }),
          prisma.prediction.count({ where: { userId } }),
          prisma.prediction.count({ where: { userId, pointsEarned: 12 } }),
        ]);
        await prisma.score.upsert({
          where: { userId },
          update: { totalPoints: totalAgg._sum.pointsEarned ?? 0, matchesPredicted, correctResults },
          create: { userId, totalPoints: totalAgg._sum.pointsEarned ?? 0, matchesPredicted, correctResults },
        });
      })
    );

    res.json({ recalculated: playedMatches.length, usersUpdated: users.length });
  } catch (error) {
    console.error("Error en POST /admin/recalculate-all:", error);
    res.status(500).json({ error: "Error al recalcular scores" });
  }
});

// ── GET /api/admin/users/:userId/stats ──────────────────────────────────────

router.get("/users/:userId/stats", ...adminGuard, async (req: Request, res: Response) => {
  const { userId } = req.params;
  try {
    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (!user) return res.status(404).json({ error: "Usuario no encontrado" });

    const [predictions, allMatches, score] = await Promise.all([
      prisma.prediction.findMany({
        where: { userId },
        include: {
          match: {
            select: {
              homeTeam: true, awayTeam: true, scheduledDate: true,
              homeGoals: true, awayGoals: true, phase: true,
            },
          },
        },
        orderBy: { match: { scheduledDate: "desc" } },
      }),
      prisma.match.findMany({ where: { homeGoals: { not: null } }, select: { id: true } }),
      prisma.score.findUnique({ where: { userId } }),
    ]);

    const playedMatchIds = new Set(allMatches.map((m) => m.id));
    const predictedMatchIds = new Set(predictions.map((p) => p.matchId));

    const exactas     = predictions.filter((p) => p.pointsEarned === 12).length;
    const ganador     = predictions.filter((p) => p.pointsEarned >= 5 && p.pointsEarned < 12).length;
    const parcial     = predictions.filter((p) => p.pointsEarned > 0 && p.pointsEarned < 5).length;
    const mal         = predictions.filter((p) => p.pointsEarned === 0 && playedMatchIds.has(p.matchId)).length;
    const sinPredecir = [...playedMatchIds].filter((id) => !predictedMatchIds.has(id)).length;

    const recentPredictions = predictions
      .filter((p) => playedMatchIds.has(p.matchId))
      .slice(0, 10)
      .map((p) => ({
        homeTeam: p.match.homeTeam,
        awayTeam: p.match.awayTeam,
        scheduledDate: p.match.scheduledDate,
        homeGoals: p.match.homeGoals,
        awayGoals: p.match.awayGoals,
        predictedHome: p.predictedHomeGoals,
        predictedAway: p.predictedAwayGoals,
        pointsEarned: p.pointsEarned,
      }));

    res.json({
      user: { id: user.id, username: user.username, email: user.email, isAdmin: user.isAdmin },
      summary: {
        totalPoints: score?.totalPoints ?? 0,
        exactas, ganador, parcial, mal, sinPredecir,
        totalPredicted: predictions.length,
      },
      recentPredictions,
    });
  } catch (error) {
    console.error("Error en GET /admin/users/:userId/stats:", error);
    res.status(500).json({ error: "Error al obtener estadísticas del usuario" });
  }
});

export default router;


