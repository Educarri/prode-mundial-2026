import { PrismaClient } from "@prisma/client";

export type TeamSide = "home" | "away";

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
    if (penaltyWinner) return penaltyPick === penaltyWinner ? 12 : goalBonus;
    return 12;
  }

  let correctOutcome: boolean;
  if (penaltyWinner) {
    if (predictedHome === predictedAway) {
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
  if (predictions.length === 0) return 0;

  await prisma.$transaction(
    predictions.map((pred) =>
      prisma.prediction.update({
        where: { id: pred.id },
        data: { pointsEarned: calculatePoints(homeGoals, awayGoals, pred.predictedHomeGoals, pred.predictedAwayGoals, penaltyWinner, pred.penaltyPick) },
      })
    )
  );

  const userIds = [...new Set(predictions.map((p) => p.userId))];
  await Promise.all(
    userIds.map(async (userId) => {
      const [totalAgg, matchesPredicted, correctResults] = await Promise.all([
        prisma.prediction.aggregate({ where: { userId }, _sum: { pointsEarned: true } }),
        prisma.prediction.count({ where: { userId } }),
        prisma.prediction.count({ where: { userId, pointsEarned: 12 } }),
      ]);
      await prisma.score.update({
        where: { userId },
        data: { totalPoints: totalAgg._sum.pointsEarned ?? 0, matchesPredicted, correctResults },
      });
    })
  );

  return predictions.length;
}
