import { Router, Request, Response } from "express";
import { z } from "zod";
import { prisma } from "../lib/prisma.js";
import { authenticateToken } from "../middleware/auth.js";

const router = Router();
router.use(authenticateToken);

function generateCode(): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  return Array.from({ length: 6 }, () => chars[Math.floor(Math.random() * chars.length)]).join("");
}

// â”€â”€ POST /api/leagues â€” crear liga â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€

router.post("/", async (req: Request, res: Response) => {
  const { name, entryFee, prizeDescription } = z.object({
    name: z.string().min(2).max(40),
    entryFee: z.number().int().min(0).max(9999999).default(0),
    prizeDescription: z.string().max(100).optional(),
  }).parse(req.body);
  const userId = req.userId!;

  let code: string;
  let attempts = 0;
  do {
    code = generateCode();
    attempts++;
  } while ((await prisma.league.findUnique({ where: { code } })) && attempts < 10);

  const league = await prisma.league.create({
    data: {
      name,
      code,
      ownerId: userId,
      entryFee,
      prizeDescription,
      members: { create: { userId, paid: true } },
    },
    include: { _count: { select: { members: true } } },
  });

  res.status(201).json(league);
});

// â”€â”€ POST /api/leagues/join â€” unirse con cÃ³digo â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€

router.post("/join", async (req: Request, res: Response) => {
  const { code } = z.object({ code: z.string().length(6) }).parse(req.body);
  const userId = req.userId!;

  const league = await prisma.league.findUnique({ where: { code: code.toUpperCase() } });
  if (!league) return res.status(404).json({ error: "CÃ³digo invÃ¡lido â€” liga no encontrada" });

  const existing = await prisma.leagueMember.findUnique({
    where: { leagueId_userId: { leagueId: league.id, userId } },
  });
  if (existing) return res.status(409).json({ error: "Ya sos miembro de esta liga" });

  await prisma.leagueMember.create({ data: { leagueId: league.id, userId } });
  res.json({ message: "Te uniste a la liga", league });
});

// â”€â”€ GET /api/leagues â€” mis ligas â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€

router.get("/", async (req: Request, res: Response) => {
  const userId = req.userId!;

  const memberships = await prisma.leagueMember.findMany({
    where: { userId },
    include: {
      league: {
        include: {
          _count: { select: { members: true } },
          owner: { select: { username: true } },
        },
      },
    },
    orderBy: { joinedAt: "asc" },
  });

  res.json(memberships.map((m) => ({
    ...m.league,
    memberCount: m.league._count.members,
    ownerUsername: m.league.owner.username,
    isOwner: m.league.ownerId === userId,
    joinedAt: m.joinedAt,
    paid: m.paid,
  })));
});

// â”€â”€ GET /api/leagues/:id â€” ranking de una liga â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€

router.get("/:id", async (req: Request, res: Response) => {
  const { id } = req.params;
  const userId = req.userId!;

  const league = await prisma.league.findUnique({
    where: { id },
    include: {
      owner: { select: { username: true } },
      members: {
        include: {
          user: {
            select: {
              id: true,
              username: true,
              score: { select: { totalPoints: true, matchesPredicted: true, correctResults: true } },
            },
          },
        },
      },
    },
  });

  if (!league) return res.status(404).json({ error: "Liga no encontrada" });

  const isMember = league.members.some((m) => m.userId === userId);
  if (!isMember) return res.status(403).json({ error: "No sos miembro de esta liga" });

  const ranking = league.members
    .map((m) => ({
      userId: m.user.id,
      username: m.user.username,
      totalPoints: m.user.score?.totalPoints ?? 0,
      matchesPredicted: m.user.score?.matchesPredicted ?? 0,
      correctResults: m.user.score?.correctResults ?? 0,
      joinedAt: m.joinedAt,
      paid: m.paid,
    }))
    .sort((a, b) => b.totalPoints - a.totalPoints)
    .map((entry, i) => ({ ...entry, position: i + 1 }));

  res.json({
    id: league.id,
    name: league.name,
    code: league.code,
    ownerUsername: league.owner.username,
    isOwner: league.ownerId === userId,
    entryFee: league.entryFee,
    prizeDescription: league.prizeDescription,
    memberCount: league.members.length,
    ranking,
    myPosition: ranking.find((r) => r.userId === userId)?.position ?? null,
  });
});

// ── PATCH /api/leagues/:id ── editar nombre (solo owner) ──────────────────────

router.patch(“/:id”, async (req: Request, res: Response) => {
  const { id } = req.params;
  const userId = req.userId!;
  const { name } = z.object({ name: z.string().min(2).max(40) }).parse(req.body);

  const league = await prisma.league.findUnique({ where: { id } });
  if (!league) return res.status(404).json({ error: “Liga no encontrada” });
  if (league.ownerId !== userId) return res.status(403).json({ error: “Solo el dueño puede editar la liga” });

  const updated = await prisma.league.update({ where: { id }, data: { name } });
  res.json(updated);
});

// ── PATCH /api/leagues/:id/members/:userId/paid ── marcar pago (solo owner) ──

router.patch("/:id/members/:memberId/paid", async (req: Request, res: Response) => {
  const { id, memberId } = req.params;
  const { paid } = z.object({ paid: z.boolean() }).parse(req.body);
  const userId = req.userId!;

  const league = await prisma.league.findUnique({ where: { id } });
  if (!league) return res.status(404).json({ error: "Liga no encontrada" });
  if (league.ownerId !== userId) return res.status(403).json({ error: "Solo el dueÃ±o puede confirmar pagos" });

  const member = await prisma.leagueMember.findUnique({
    where: { leagueId_userId: { leagueId: id, userId: memberId } },
  });
  if (!member) return res.status(404).json({ error: "Miembro no encontrado" });

  await prisma.leagueMember.update({
    where: { leagueId_userId: { leagueId: id, userId: memberId } },
    data: { paid },
  });

  res.json({ message: paid ? "Pago confirmado" : "Pago marcado como pendiente" });
});

// â”€â”€ DELETE /api/leagues/:id/leave â€” salir de una liga â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€

router.delete("/:id/leave", async (req: Request, res: Response) => {
  const { id } = req.params;
  const userId = req.userId!;

  const league = await prisma.league.findUnique({
    where: { id },
    include: {
      members: { orderBy: { joinedAt: "asc" }, select: { userId: true } },
    },
  });
  if (!league) return res.status(404).json({ error: "Liga no encontrada" });

  const isMember = league.members.some((m) => m.userId === userId);
  if (!isMember) return res.status(404).json({ error: "No sos miembro de esta liga" });

  // Ãšltimo miembro â€” eliminar la liga completa
  if (league.members.length === 1) {
    await prisma.league.delete({ where: { id } });
    return res.json({ message: "Saliste y la liga fue eliminada (estabas solo)" });
  }

  // Si el dueÃ±o sale y quedan otros, transferir al miembro mÃ¡s antiguo que no sea el dueÃ±o
  if (league.ownerId === userId) {
    const nextOwner = league.members.find((m) => m.userId !== userId)!;
    await prisma.league.update({ where: { id }, data: { ownerId: nextOwner.userId } });
  }

  await prisma.leagueMember.delete({ where: { leagueId_userId: { leagueId: id, userId } } });
  res.json({ message: "Saliste de la liga" });
});

export default router;


