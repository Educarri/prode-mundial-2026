import { PrismaClient } from "@prisma/client";

export function calculatePoints(
  homeGoals: number,
  awayGoals: number,
  predictedHome: number,
  predictedAway: number,
  penaltyWinner?: string | null,
  penaltyPick?: string | null,
): number {
  const exactHome = predictedHome === homeGoals;
  const exactAway = predictedAway === awayGoals;
  const goalBonus = (exactHome ? 1 : 0) + (exactAway ? 1 : 0);

  if (exactHome && exactAway) {
    // Partido fue a penales: además de los goles hay que acertar quién ganó
    if (penaltyWinner) return penaltyPick === penaltyWinner ? 12 : goalBonus;
    return 12;
  }

  let correctOutcome: boolean;
  if (penaltyWinner) {
    // El ganador real es quien ganó en penales
    if (predictedHome === predictedAway) {
      // Usuario predijo empate → correcto solo si también acertó quién gana en penales
      correctOutcome = penaltyPick === penaltyWinner;
    } else {
      correctOutcome =
        (penaltyWinner === "home" && predictedHome > predictedAway) ||
        (penaltyWinner === "away" && predictedAway > predictedHome);
    }
  } else {
    correctOutcome =
      (homeGoals > awayGoals && predictedHome > predictedAway) ||
      (homeGoals < awayGoals && predictedHome < predictedAway) ||
      (homeGoals === awayGoals && predictedHome === predictedAway);
  }

  return correctOutcome ? 5 + goalBonus : goalBonus;
}

export async function recalculateMatchScores(
  prisma: PrismaClient,
  matchId: string,
  homeGoals: number,
  awayGoals: number,
  penaltyWinner?: string | null,
): Promise<number> {
  const predictions = await prisma.prediction.findMany({ where: { matchId } });

  for (const pred of predictions) {
    const points = calculatePoints(homeGoals, awayGoals, pred.predictedHomeGoals, pred.predictedAwayGoals, penaltyWinner, pred.penaltyPick);

    await prisma.prediction.update({ where: { id: pred.id }, data: { pointsEarned: points } });

    const [totalAgg, matchCount, correctCount] = await Promise.all([
      prisma.prediction.aggregate({ where: { userId: pred.userId }, _sum: { pointsEarned: true } }),
      prisma.prediction.count({ where: { userId: pred.userId } }),
      prisma.prediction.count({ where: { userId: pred.userId, pointsEarned: 12 } }),
    ]);

    await prisma.score.update({
      where: { userId: pred.userId },
      data: {
        totalPoints: totalAgg._sum.pointsEarned ?? 0,
        matchesPredicted: matchCount,
        correctResults: correctCount,
      },
    });
  }

  return predictions.length;
}
