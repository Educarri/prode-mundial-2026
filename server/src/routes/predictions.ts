import { Router, Request, Response } from "express";
import { z } from "zod";
import { prisma } from "../lib/prisma.js";
import { authenticateToken, authorizeUser } from "../middleware/auth.js";

const router = Router();

// ============================================================================
// SCHEMAS DE VALIDACIÃ“N
// ============================================================================

const createPredictionSchema = z.object({
  matchId: z.string().min(1, "matchId requerido"),
  predictedHomeGoals: z.number().int().min(0).max(10, "MÃ¡ximo 10 goles esperados"),
  predictedAwayGoals: z.number().int().min(0).max(10, "MÃ¡ximo 10 goles esperados"),
  penaltyPick: z.enum(["home", "away"]).nullable().optional(),
});

type CreatePredictionInput = z.infer<typeof createPredictionSchema>;

// ============================================================================
// ENDPOINTS
// ============================================================================

/**
 * GET /api/predictions/user/:userId
 * Obtener todas las predicciones de un usuario
 */
router.get(
  "/user/:userId",
  authenticateToken,
  authorizeUser("userId"),
  async (req: Request, res: Response) => {
    try {
      const { userId } = req.params;

      const predictions = await prisma.prediction.findMany({
        where: { userId },
        include: {
          match: {
            select: {
              id: true,
              homeTeam: true,
              awayTeam: true,
              scheduledDate: true,
              phase: true,
              homeGoals: true,
              awayGoals: true,
            },
          },
        },
        orderBy: {
          match: {
            scheduledDate: "asc",
          },
        },
      });

      const formattedPredictions = predictions.map((pred) => ({
        id: pred.id,
        matchId: pred.matchId,
        match: {
          id: pred.match.id,
          homeTeam: pred.match.homeTeam,
          awayTeam: pred.match.awayTeam,
          scheduledDate: pred.match.scheduledDate,
          phase: pred.match.phase,
          isPlayed: pred.match.homeGoals !== null,
          result: {
            homeGoals: pred.match.homeGoals,
            awayGoals: pred.match.awayGoals,
          },
        },
        prediction: {
          homeGoals: pred.predictedHomeGoals,
          awayGoals: pred.predictedAwayGoals,
        },
        pointsEarned: pred.pointsEarned,
        createdAt: pred.createdAt,
        updatedAt: pred.updatedAt,
      }));

      res.json({
        total: formattedPredictions.length,
        predictions: formattedPredictions,
      });
    } catch (error) {
      console.error("Error en GET /predictions/user/:userId:", error);
      res.status(500).json({ error: "Error al obtener predicciones" });
    }
  }
);

/**
 * POST /api/predictions
 * Crear nueva predicciÃ³n
 * Body: { matchId, predictedHomeGoals, predictedAwayGoals }
 */
router.post("/", authenticateToken, async (req: Request, res: Response) => {
  try {
    // Validar input
    const parsed = createPredictionSchema.safeParse(req.body);
    if (!parsed.success) {
      const errors = parsed.error.flatten();
      return res.status(400).json({ errors });
    }

    const { matchId, predictedHomeGoals, predictedAwayGoals, penaltyPick } = parsed.data;
    const userId = req.userId!;

    // Verificar que el partido existe
    const match = await prisma.match.findUnique({
      where: { id: matchId },
    });

    if (!match) {
      return res.status(404).json({ error: "Partido no encontrado" });
    }

    // Verificar que falten mÃ¡s de 2 horas para el partido
    const cutoff = new Date(match.scheduledDate.getTime() - 2 * 60 * 60 * 1000);
    if (new Date() > cutoff) {
      return res
        .status(400)
        .json({ error: "Las predicciones cierran 2 horas antes del partido" });
    }

    // Verificar que el usuario no tenga ya una predicciÃ³n para este partido
    const existingPrediction = await prisma.prediction.findUnique({
      where: {
        userId_matchId: {
          userId,
          matchId,
        },
      },
    });

    if (existingPrediction) {
      return res
        .status(409)
        .json({ error: "Ya tienes una predicciÃ³n para este partido" });
    }

    // Crear predicciÃ³n
    const prediction = await prisma.prediction.create({
      data: {
        userId,
        matchId,
        predictedHomeGoals,
        predictedAwayGoals,
        penaltyPick: penaltyPick ?? null,
      },
      include: {
        match: {
          select: {
            homeTeam: true,
            awayTeam: true,
            scheduledDate: true,
            phase: true,
          },
        },
      },
    });

    // Actualizar contador de predicciones del usuario
    await updateUserPredictionCount(userId);

    res.status(201).json({
      message: "PredicciÃ³n creada exitosamente",
      prediction: {
        id: prediction.id,
        matchId: prediction.matchId,
        match: prediction.match,
        prediction: {
          homeGoals: prediction.predictedHomeGoals,
          awayGoals: prediction.predictedAwayGoals,
        },
        createdAt: prediction.createdAt,
      },
    });
  } catch (error) {
    console.error("Error al crear predicciÃ³n:", error);
    res.status(500).json({ error: "Error al crear predicciÃ³n" });
  }
});

/**
 * PATCH /api/predictions/:id
 * Actualizar predicciÃ³n existente (solo si el partido aÃºn no comenzÃ³)
 * Body: { predictedHomeGoals, predictedAwayGoals }
 */
router.patch("/:id", authenticateToken, async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const userId = req.userId!;
    const { predictedHomeGoals, predictedAwayGoals, penaltyPick } = req.body;

    // Validar input
    if (
      predictedHomeGoals === undefined ||
      predictedAwayGoals === undefined
    ) {
      return res
        .status(400)
        .json({ error: "predictedHomeGoals y predictedAwayGoals requeridos" });
    }

    if (
      !Number.isInteger(predictedHomeGoals) ||
      !Number.isInteger(predictedAwayGoals) ||
      predictedHomeGoals < 0 ||
      predictedAwayGoals < 0
    ) {
      return res
        .status(400)
        .json({ error: "Los goles deben ser nÃºmeros enteros no negativos" });
    }

    // Obtener predicciÃ³n
    const prediction = await prisma.prediction.findUnique({
      where: { id },
      include: { match: true },
    });

    if (!prediction) {
      return res.status(404).json({ error: "PredicciÃ³n no encontrada" });
    }

    // Verificar que pertenece al usuario
    if (prediction.userId !== userId) {
      return res
        .status(403)
        .json({ error: "No autorizado para actualizar esta predicciÃ³n" });
    }

    // Verificar que el partido no se haya jugado ya
    if (prediction.match.homeGoals !== null) {
      return res.status(400).json({ error: "No se puede modificar la predicciÃ³n de un partido ya jugado" });
    }

    // Verificar que falten mÃ¡s de 2 horas para el partido
    const cutoff = new Date(prediction.match.scheduledDate.getTime() - 2 * 60 * 60 * 1000);
    if (new Date() > cutoff) {
      return res
        .status(400)
        .json({ error: "Las predicciones cierran 2 horas antes del partido" });
    }

    // Actualizar predicciÃ³n
    const updatedPrediction = await prisma.prediction.update({
      where: { id },
      data: {
        predictedHomeGoals: Number(predictedHomeGoals),
        predictedAwayGoals: Number(predictedAwayGoals),
        penaltyPick: penaltyPick !== undefined ? (penaltyPick ?? null) : undefined,
        updatedAt: new Date(),
      },
      include: {
        match: {
          select: {
            homeTeam: true,
            awayTeam: true,
            scheduledDate: true,
            phase: true,
          },
        },
      },
    });

    res.json({
      message: "PredicciÃ³n actualizada exitosamente",
      prediction: {
        id: updatedPrediction.id,
        matchId: updatedPrediction.matchId,
        match: updatedPrediction.match,
        prediction: {
          homeGoals: updatedPrediction.predictedHomeGoals,
          awayGoals: updatedPrediction.predictedAwayGoals,
        },
        updatedAt: updatedPrediction.updatedAt,
      },
    });
  } catch (error) {
    console.error("Error al actualizar predicciÃ³n:", error);
    res.status(500).json({ error: "Error al actualizar predicciÃ³n" });
  }
});

/**
 * DELETE /api/predictions/:id
 * Eliminar predicciÃ³n (solo si el partido aÃºn no comenzÃ³)
 */
router.delete("/:id", authenticateToken, async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const userId = req.userId!;

    // Obtener predicciÃ³n
    const prediction = await prisma.prediction.findUnique({
      where: { id },
      include: { match: true },
    });

    if (!prediction) {
      return res.status(404).json({ error: "PredicciÃ³n no encontrada" });
    }

    // Verificar que pertenece al usuario
    if (prediction.userId !== userId) {
      return res
        .status(403)
        .json({ error: "No autorizado para eliminar esta predicciÃ³n" });
    }

    // Verificar que el partido no se haya jugado ya
    if (prediction.match.homeGoals !== null) {
      return res.status(400).json({ error: "No se puede eliminar la predicciÃ³n de un partido ya jugado" });
    }

    // Verificar que falten mÃ¡s de 2 horas para el partido
    const cutoff = new Date(prediction.match.scheduledDate.getTime() - 2 * 60 * 60 * 1000);
    if (new Date() > cutoff) {
      return res
        .status(400)
        .json({ error: "Las predicciones cierran 2 horas antes del partido" });
    }

    // Eliminar predicciÃ³n
    await prisma.prediction.delete({
      where: { id },
    });

    // Actualizar contador de predicciones del usuario
    await updateUserPredictionCount(userId);

    res.json({ message: "PredicciÃ³n eliminada exitosamente" });
  } catch (error) {
    console.error("Error al eliminar predicciÃ³n:", error);
    res.status(500).json({ error: "Error al eliminar predicciÃ³n" });
  }
});

// ============================================================================
// HELPER FUNCTIONS
// ============================================================================

/**
 * Actualizar el contador de predicciones del usuario
 */
async function updateUserPredictionCount(userId: string) {
  try {
    const matchesPredicted = await prisma.prediction.count({
      where: { userId },
    });

    await prisma.score.update({
      where: { userId },
      data: { matchesPredicted },
    });
  } catch (error) {
    console.error("Error actualizando contador de predicciones:", error);
  }
}

export default router;


