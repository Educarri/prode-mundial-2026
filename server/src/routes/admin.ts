import { Router, Request, Response, NextFunction } from "express";
import { z } from "zod";
import { prisma } from "../lib/prisma.js";
import { authenticateToken } from "../middleware/auth.js";
import { recalculateMatchScores } from "../utils/scoring.js";
import { fetchWorldCupFixtures, isConfigured, isFinished } from "../services/sportsApi.js";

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

export default router;


