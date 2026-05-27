import { Router, Request, Response } from "express";
import { prisma } from "../lib/prisma.js";
import { authenticateToken, authorizeUser } from "../middleware/auth.js";

const router = Router();

// ============================================================================
// ENDPOINTS
// ============================================================================

/**
 * GET /api/scores/ranking
 * Obtener ranking global (top 100 usuarios)
 * Query params: ?limit=50&offset=0
 */
router.get("/ranking", authenticateToken, async (req: Request, res: Response) => {
  try {
    const limit = Math.min(Number(req.query.limit) || 100, 100); // MÃ¡ximo 100
    const offset = Number(req.query.offset) || 0;

    // Obtener usuarios ordenados por puntos
    const ranking = await prisma.score.findMany({
      orderBy: { totalPoints: "desc" },
      take: limit,
      skip: offset,
      include: {
        user: {
          select: {
            id: true,
            username: true,
            email: false, // No exponer email pÃºblicamente
          },
        },
      },
    });

    // Agregar posiciÃ³n
    const rankingWithPosition = ranking.map((score, index) => ({
      position: offset + index + 1,
      userId: score.userId,
      username: score.user.username,
      totalPoints: score.totalPoints,
      matchesPredicted: score.matchesPredicted,
      correctResults: score.correctResults,
      accuracy:
        score.matchesPredicted > 0
          ? ((score.correctResults / score.matchesPredicted) * 100).toFixed(1)
          : "0",
    }));

    // Obtener posiciÃ³n del usuario actual
    const userScore = await prisma.score.findUnique({
      where: { userId: req.userId! },
    });

    const userPosition = await prisma.score.count({
      where: {
        totalPoints: {
          gt: userScore?.totalPoints || 0,
        },
      },
    });

    res.json({
      ranking: rankingWithPosition,
      userPosition: userPosition + 1,
      userScore: userScore ? {
        totalPoints: userScore.totalPoints,
        matchesPredicted: userScore.matchesPredicted,
        correctResults: userScore.correctResults,
      } : null,
    });
  } catch (error) {
    console.error("Error en GET /scores/ranking:", error);
    res.status(500).json({ error: "Error al obtener ranking" });
  }
});

/**
 * GET /api/scores/user/:userId
 * Obtener score detallado de un usuario especÃ­fico
 */
router.get(
  "/user/:userId",
  authenticateToken,
  async (req: Request, res: Response) => {
    try {
      const { userId } = req.params;

      const score = await prisma.score.findUnique({
        where: { userId },
        include: {
          user: {
            select: {
              id: true,
              username: true,
              createdAt: true,
            },
          },
        },
      });

      if (!score) {
        return res.status(404).json({ error: "Score no encontrado" });
      }

      // Obtener posiciÃ³n en ranking
      const position = await prisma.score.count({
        where: {
          totalPoints: {
            gt: score.totalPoints,
          },
        },
      });

      // Obtener predicciones con puntos del usuario
      const predictions = await prisma.prediction.findMany({
        where: { userId },
        include: {
          match: {
            select: {
              id: true,
              homeTeam: true,
              awayTeam: true,
              phase: true,
              scheduledDate: true,
            },
          },
        },
        orderBy: { createdAt: "desc" },
        take: 10,
      });

      res.json({
        user: {
          id: score.user.id,
          username: score.user.username,
          joinedAt: score.user.createdAt,
        },
        score: {
          totalPoints: score.totalPoints,
          position: position + 1,
          matchesPredicted: score.matchesPredicted,
          correctResults: score.correctResults,
          accuracy:
            score.matchesPredicted > 0
              ? ((score.correctResults / score.matchesPredicted) * 100).toFixed(1)
              : "0",
        },
        recentPredictions: predictions.map((pred) => ({
          id: pred.id,
          match: {
            homeTeam: pred.match.homeTeam,
            awayTeam: pred.match.awayTeam,
            phase: pred.match.phase,
            scheduledDate: pred.match.scheduledDate,
          },
          pointsEarned: pred.pointsEarned,
        })),
      });
    } catch (error) {
      console.error("Error en GET /scores/user/:userId:", error);
      res.status(500).json({ error: "Error al obtener score" });
    }
  }
);

/**
 * GET /api/scores/me
 * Obtener mi score (del usuario autenticado)
 */
router.get("/me", authenticateToken, async (req: Request, res: Response) => {
  try {
    const userId = req.userId!;

    const score = await prisma.score.findUnique({
      where: { userId },
      include: {
        user: {
          select: {
            id: true,
            username: true,
            email: true,
            createdAt: true,
          },
        },
      },
    });

    if (!score) {
      return res.status(404).json({ error: "Score no encontrado" });
    }

    // Obtener posiciÃ³n en ranking
    const position = await prisma.score.count({
      where: {
        totalPoints: {
          gt: score.totalPoints,
        },
      },
    });

    // EstadÃ­sticas adicionales
    const predictions = await prisma.prediction.findMany({
      where: { userId },
      include: { match: true },
    });

    const stats = {
      totalPredictions: predictions.length,
      perfectScores: predictions.filter((p) => p.pointsEarned === 10).length,
      goodGuesses: predictions.filter((p) => p.pointsEarned === 5).length,
      partialGuesses: predictions.filter((p) => p.pointsEarned === 2).length,
      missedGuesses: predictions.filter((p) => p.pointsEarned === 0).length,
    };

    res.json({
      user: {
        id: score.user.id,
        username: score.user.username,
        email: score.user.email,
        joinedAt: score.user.createdAt,
      },
      score: {
        totalPoints: score.totalPoints,
        position: position + 1,
        matchesPredicted: score.matchesPredicted,
        correctResults: score.correctResults,
        accuracy:
          score.matchesPredicted > 0
            ? ((score.correctResults / score.matchesPredicted) * 100).toFixed(1)
            : "0",
      },
      stats,
    });
  } catch (error) {
    console.error("Error en GET /scores/me:", error);
    res.status(500).json({ error: "Error al obtener tu score" });
  }
});

/**
 * GET /api/scores/stats/leaders
 * Obtener estadÃ­sticas de los top 5 lÃ­deres
 */
router.get(
  "/stats/leaders",
  authenticateToken,
  async (req: Request, res: Response) => {
    try {
      const leaders = await prisma.score.findMany({
        orderBy: { totalPoints: "desc" },
        take: 5,
        include: {
          user: {
            select: {
              username: true,
            },
          },
        },
      });

      const formattedLeaders = leaders.map((leader, index) => ({
        position: index + 1,
        username: leader.user.username,
        totalPoints: leader.totalPoints,
        matchesPredicted: leader.matchesPredicted,
        correctResults: leader.correctResults,
        accuracy:
          leader.matchesPredicted > 0
            ? ((leader.correctResults / leader.matchesPredicted) * 100).toFixed(1)
            : "0",
      }));

      res.json({
        leaders: formattedLeaders,
      });
    } catch (error) {
      console.error("Error en GET /scores/stats/leaders:", error);
      res.status(500).json({ error: "Error al obtener lÃ­deres" });
    }
  }
);

/**
 * GET /api/scores/my-stats
 * Estadísticas detalladas del usuario autenticado para la página /stats
 */
router.get("/my-stats", authenticateToken, async (req: Request, res: Response) => {
  try {
    const userId = req.userId!;

    const [predictions, allMatches, score] = await Promise.all([
      prisma.prediction.findMany({
        where: { userId },
        include: {
          match: {
            select: {
              id: true,
              homeTeam: true,
              awayTeam: true,
              scheduledDate: true,
              phase: true,
              group: true,
              homeGoals: true,
              awayGoals: true,
            },
          },
        },
        orderBy: { match: { scheduledDate: "asc" } },
      }),
      prisma.match.findMany({
        where: { homeGoals: { not: null } },
        select: { id: true },
      }),
      prisma.score.findUnique({ where: { userId } }),
    ]);

    const playedMatchIds = new Set(allMatches.map((m) => m.id));
    const predictedMatchIds = new Set(predictions.map((p) => p.matchId));

    const exactas   = predictions.filter((p) => p.pointsEarned === 12);
    const ganador   = predictions.filter((p) => p.pointsEarned >= 5 && p.pointsEarned < 12);
    const parcial   = predictions.filter((p) => p.pointsEarned > 0 && p.pointsEarned < 5);
    const mal       = predictions.filter((p) => p.pointsEarned === 0 && playedMatchIds.has(p.matchId));
    const sinPredecir = [...playedMatchIds].filter((id) => !predictedMatchIds.has(id)).length;

    // Agrupación por jornada (usando fecha ART UTC-3)
    const toARTDate = (d: Date) =>
      new Date(d.getTime() - 3 * 60 * 60 * 1000).toISOString().slice(0, 10);

    const getJornada = (dateStr: string) => {
      const d = toARTDate(new Date(dateStr));
      if (d >= "2026-06-11" && d <= "2026-06-16") return "J1";
      if (d >= "2026-06-19" && d <= "2026-06-24") return "J2";
      return "J3";
    };

    const jornadaMap: Record<string, { label: string; pts: number; exactas: number; ganador: number; mal: number }> = {
      J1: { label: "Jornada 1", pts: 0, exactas: 0, ganador: 0, mal: 0 },
      J2: { label: "Jornada 2", pts: 0, exactas: 0, ganador: 0, mal: 0 },
      J3: { label: "Jornada 3", pts: 0, exactas: 0, ganador: 0, mal: 0 },
    };

    let cumulative = 0;
    const evolution: { date: string; pts: number; cumulative: number }[] = [];
    const dateMap: Record<string, number> = {};

    for (const pred of predictions) {
      if (!playedMatchIds.has(pred.matchId)) continue;
      const j = getJornada(pred.match.scheduledDate.toISOString());
      if (jornadaMap[j]) {
        jornadaMap[j].pts += pred.pointsEarned;
        if (pred.pointsEarned === 12) jornadaMap[j].exactas++;
        else if (pred.pointsEarned >= 5) jornadaMap[j].ganador++;
        else if (pred.pointsEarned === 0) jornadaMap[j].mal++;
      }
      const day = toARTDate(pred.match.scheduledDate);
      dateMap[day] = (dateMap[day] ?? 0) + pred.pointsEarned;
    }

    for (const [day, pts] of Object.entries(dateMap).sort()) {
      cumulative += pts;
      evolution.push({ date: day, pts, cumulative });
    }

    const jornadaData = Object.values(jornadaMap).filter(
      (j) => j.pts > 0 || j.exactas > 0 || j.ganador > 0 || j.mal > 0
    );

    res.json({
      summary: {
        totalPoints: score?.totalPoints ?? 0,
        exactas: exactas.length,
        ganador: ganador.length,
        parcial: parcial.length,
        mal: mal.length,
        sinPredecir,
        totalPredicted: predictions.length,
      },
      byJornada: jornadaData,
      evolution,
    });
  } catch (error) {
    console.error("Error en GET /scores/my-stats:", error);
    res.status(500).json({ error: "Error al obtener estadisticas" });
  }
});

export default router;


