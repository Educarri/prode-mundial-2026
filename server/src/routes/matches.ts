import { Router, Request, Response } from "express";
import { prisma } from "../index.js";
import { authenticateToken } from "../middleware/auth.js";
import { calculatePoints } from "../utils/scoring.js";

const router = Router();

// ============================================================================
// ENDPOINTS
// ============================================================================

/**
 * GET /api/matches
 * Listar todos los partidos, con filtros opcionales
 * Query params: ?phase=groups&upcoming=true
 */
router.get("/", authenticateToken, async (req: Request, res: Response) => {
  try {
    const { phase, upcoming } = req.query;

    const where: any = {};

    // Filtro por fase
    if (phase) {
      where.phase = String(phase);
    }

    // Filtro por partidos próximos (sin resultado aún)
    if (upcoming === "true") {
      where.homeGoals = null;
      where.awayGoals = null;
    }

    // Ordenar por fecha
    const matches = await prisma.match.findMany({
      where,
      orderBy: {
        scheduledDate: "asc",
      },
      include: {
        predictions: {
          where: {
            userId: req.userId,
          },
          select: {
            id: true,
            predictedHomeGoals: true,
            predictedAwayGoals: true,
            pointsEarned: true,
          },
        },
      },
    });

    // Formatear respuesta
    const formattedMatches = matches.map((match) => ({
      id: match.id,
      homeTeam: match.homeTeam,
      awayTeam: match.awayTeam,
      scheduledDate: match.scheduledDate,
      phase: match.phase,
      group: match.group,
      stadium: match.stadium,
      result: {
        homeGoals: match.homeGoals,
        awayGoals: match.awayGoals,
        penaltyWinner: match.penaltyWinner,
      },
      isPlayed: match.homeGoals !== null && match.awayGoals !== null,
      userPrediction: match.predictions[0] || null,
    }));

    res.json({
      total: formattedMatches.length,
      matches: formattedMatches,
    });
  } catch (error) {
    console.error("Error en GET /matches:", error);
    res.status(500).json({ error: "Error al obtener partidos" });
  }
});

/**
 * GET /api/matches/:id
 * Obtener detalle de un partido específico
 */
router.get("/:id", authenticateToken, async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    const match = await prisma.match.findUnique({
      where: { id },
      include: {
        predictions: {
          where: {
            userId: req.userId,
          },
          select: {
            id: true,
            predictedHomeGoals: true,
            predictedAwayGoals: true,
            pointsEarned: true,
            createdAt: true,
          },
        },
      },
    });

    if (!match) {
      return res.status(404).json({ error: "Partido no encontrado" });
    }

    res.json({
      id: match.id,
      homeTeam: match.homeTeam,
      awayTeam: match.awayTeam,
      scheduledDate: match.scheduledDate,
      phase: match.phase,
      result: {
        homeGoals: match.homeGoals,
        awayGoals: match.awayGoals,
      },
      isPlayed: match.homeGoals !== null && match.awayGoals !== null,
      userPrediction: match.predictions[0] || null,
    });
  } catch (error) {
    console.error("Error en GET /matches/:id:", error);
    res.status(500).json({ error: "Error al obtener partido" });
  }
});

/**
 * GET /api/matches/phase/:phase
 * Listar partidos por fase (groups, round16, quarterfinals, etc)
 */
router.get(
  "/phase/:phase",
  authenticateToken,
  async (req: Request, res: Response) => {
    try {
      const { phase } = req.params;

      // Validar fase válida
      const validPhases = [
        "groups",
        "round32",
        "round16",
        "quarterfinals",
        "semifinals",
        "third_place",
        "final",
      ];
      if (!validPhases.includes(phase)) {
        return res.status(400).json({ error: "Fase inválida" });
      }

      const matches = await prisma.match.findMany({
        where: { phase },
        orderBy: { scheduledDate: "asc" },
        include: {
          predictions: {
            where: { userId: req.userId },
            select: {
              id: true,
              predictedHomeGoals: true,
              predictedAwayGoals: true,
              pointsEarned: true,
            },
          },
        },
      });

      const formattedMatches = matches.map((match) => ({
        id: match.id,
        homeTeam: match.homeTeam,
        awayTeam: match.awayTeam,
        scheduledDate: match.scheduledDate,
        phase: match.phase,
        group: match.group,
        stadium: match.stadium,
        result: {
          homeGoals: match.homeGoals,
          awayGoals: match.awayGoals,
          penaltyWinner: match.penaltyWinner,
        },
        isPlayed: match.homeGoals !== null && match.awayGoals !== null,
        userPrediction: match.predictions[0] || null,
      }));

      res.json({
        phase,
        total: formattedMatches.length,
        matches: formattedMatches,
      });
    } catch (error) {
      console.error("Error en GET /matches/phase/:phase:", error);
      res.status(500).json({ error: "Error al obtener partidos por fase" });
    }
  }
);

/**
 * POST /api/matches (ADMIN ONLY)
 * Crear nuevo partido
 * Body: { homeTeam, awayTeam, scheduledDate, phase }
 */
router.post("/", authenticateToken, async (req: Request, res: Response) => {
  try {
    // TODO: Verificar que sea admin
    const { homeTeam, awayTeam, scheduledDate, phase } = req.body;

    // Validación básica
    if (!homeTeam || !awayTeam || !scheduledDate || !phase) {
      return res.status(400).json({ error: "Campos requeridos incompletos" });
    }

    const match = await prisma.match.create({
      data: {
        homeTeam,
        awayTeam,
        scheduledDate: new Date(scheduledDate),
        phase,
      },
    });

    res.status(201).json(match);
  } catch (error) {
    console.error("Error al crear partido:", error);
    res.status(500).json({ error: "Error al crear partido" });
  }
});

/**
 * PATCH /api/matches/:id (ADMIN ONLY)
 * Actualizar resultado de partido (cuando se juega)
 * Body: { homeGoals, awayGoals }
 */
router.patch("/:id", authenticateToken, async (req: Request, res: Response) => {
  try {
    // TODO: Verificar que sea admin
    const { id } = req.params;
    const { homeGoals, awayGoals } = req.body;

    if (homeGoals === undefined || awayGoals === undefined) {
      return res
        .status(400)
        .json({ error: "homeGoals y awayGoals requeridos" });
    }

    // Obtener el partido
    const match = await prisma.match.findUnique({
      where: { id },
      include: { predictions: true },
    });

    if (!match) {
      return res.status(404).json({ error: "Partido no encontrado" });
    }

    // Actualizar partido
    const updatedMatch = await prisma.match.update({
      where: { id },
      data: {
        homeGoals: Number(homeGoals),
        awayGoals: Number(awayGoals),
        updatedAt: new Date(),
      },
    });

    await calculateAndUpdateScores(match.id, homeGoals, awayGoals, updatedMatch.penaltyWinner);

    res.json({
      message: "Partido actualizado y puntos calculados",
      match: updatedMatch,
    });
  } catch (error) {
    console.error("Error al actualizar partido:", error);
    res.status(500).json({ error: "Error al actualizar partido" });
  }
});

// ============================================================================
// HELPER FUNCTIONS
// ============================================================================

async function calculateAndUpdateScores(
  matchId: string,
  homeGoals: number,
  awayGoals: number,
  penaltyWinner?: string | null,
) {
  try {
    const predictions = await prisma.prediction.findMany({ where: { matchId } });

    for (const prediction of predictions) {
      const points = calculatePoints(
        homeGoals, awayGoals,
        prediction.predictedHomeGoals, prediction.predictedAwayGoals,
        penaltyWinner, prediction.penaltyPick,
      );

      await prisma.prediction.update({ where: { id: prediction.id }, data: { pointsEarned: points } });
      await updateUserScore(prediction.userId);
    }
  } catch (error) {
    console.error("Error calculando puntos:", error);
  }
}

async function updateUserScore(userId: string) {
  try {
    const [totalAgg, matchesPredicted, correctResults] = await Promise.all([
      prisma.prediction.aggregate({ where: { userId }, _sum: { pointsEarned: true } }),
      prisma.prediction.count({ where: { userId } }),
      prisma.prediction.count({ where: { userId, pointsEarned: 12 } }),
    ]);

    await prisma.score.update({
      where: { userId },
      data: {
        totalPoints: totalAgg._sum.pointsEarned ?? 0,
        matchesPredicted,
        correctResults,
      },
    });
  } catch (error) {
    console.error("Error actualizando score:", error);
  }
}

export default router;
