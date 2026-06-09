import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "../store/authStore";
import { useAuthStore } from "../store/authStore";
import { ArrowLeft, Copy, Check, Users, Crown, Trophy, Target, Gift, Share2, Pencil, X } from "lucide-react";
import clsx from "clsx";

interface RankingEntry {
  position: number;
  userId: string;
  username: string;
  totalPoints: number;
  matchesPredicted: number;
  correctResults: number;
  paid: boolean;
}

interface LeagueDetail {
  id: string;
  name: string;
  code: string;
  ownerUsername: string;
  isOwner: boolean;
  memberCount: number;
  entryFee: number;
  prizeDescription?: string;
  myPosition: number | null;
  ranking: RankingEntry[];
}

export default function LeaguePage() {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuthStore();
  const [copied, setCopied] = useState(false);
  const [pendingMemberId, setPendingMemberId] = useState<string | null>(null);
  const [editingName, setEditingName] = useState(false);
  const [nameInput, setNameInput] = useState("");
  const [paidError, setPaidError] = useState<string | null>(null);
  const [renameError, setRenameError] = useState<string | null>(null);
  const queryClient = useQueryClient();

  const { data: league, isLoading, isError } = useQuery<LeagueDetail>({
    queryKey: ["league", id],
    queryFn: async () => (await api.get(`/leagues/${id}`)).data,
  });

  const paidMutation = useMutation({
    mutationFn: async ({ memberId, paid }: { memberId: string; paid: boolean }) =>
      (await api.patch(`/leagues/${id}/members/${memberId}/paid`, { paid })).data,
    onMutate: ({ memberId }) => { setPendingMemberId(memberId); setPaidError(null); },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["league", id] }),
    onError: () => setPaidError("No se pudo actualizar el pago. Intentá de nuevo."),
    onSettled: () => setPendingMemberId(null),
  });

  const renameMutation = useMutation({
    mutationFn: async (name: string) =>
      (await api.patch(`/leagues/${id}`, { name })).data,
    onMutate: () => setRenameError(null),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["league", id] });
      queryClient.invalidateQueries({ queryKey: ["leagues"] });
      setEditingName(false);
    },
    onError: (err: any) => {
      const msg = err?.response?.data?.error ?? "No se pudo guardar el nombre. Intentá de nuevo.";
      setRenameError(msg);
    },
  });

  const copyCode = () => {
    navigator.clipboard.writeText(league?.code ?? "");
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const shareInvite = async () => {
    if (!league) return;
    const text = `Te invito a mi liga "${league.name}" en el Prode Mundial 2026! 🏆\nUsá el código: ${league.code}\nEntrá en: ${window.location.origin}`;
    if (navigator.share) {
      await navigator.share({ title: "Prode Mundial 2026", text });
    } else {
      navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 flex items-center justify-center">
        <div className="text-slate-500">Cargando...</div>
      </div>
    );
  }

  if (isError || !league) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 flex flex-col items-center justify-center gap-4">
        <p className="text-slate-400">Liga no encontrada o no tenés acceso</p>
        <Link to="/leagues" className="text-blue-400 hover:text-blue-300 text-sm">← Volver a ligas</Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
      <header className="bg-slate-800/50 backdrop-blur-md border-b border-slate-700 sticky top-0 z-40">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 py-4 flex items-center gap-4">
          <Link to="/leagues" className="flex items-center gap-2 text-slate-400 hover:text-white transition text-sm font-medium">
            <ArrowLeft className="w-4 h-4" />
            Ligas
          </Link>
          <div className="w-px h-5 bg-slate-700" />
          {editingName ? (
            <div className="flex flex-col gap-1 flex-1 min-w-0">
              <form
                className="flex items-center gap-2"
                onSubmit={(e) => { e.preventDefault(); if (nameInput.trim().length >= 2) renameMutation.mutate(nameInput.trim()); }}
              >
                <input
                  autoFocus
                  value={nameInput}
                  onChange={(e) => setNameInput(e.target.value)}
                  maxLength={40}
                  className="flex-1 min-w-0 bg-slate-700 border border-slate-600 rounded-lg px-3 py-1.5 text-sm text-white focus:outline-none focus:border-purple-500"
                />
                <button
                  type="submit"
                  disabled={nameInput.trim().length < 2 || renameMutation.isPending}
                  className="px-3 py-1.5 rounded-lg bg-purple-600 hover:bg-purple-500 disabled:opacity-40 text-white text-xs font-semibold transition"
                >
                  {renameMutation.isPending ? "Guardando…" : "Guardar"}
                </button>
                <button
                  type="button"
                  onClick={() => { setEditingName(false); setRenameError(null); }}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-white transition"
                >
                  <X className="w-4 h-4" />
                </button>
              </form>
              {renameError && (
                <p className="text-xs text-red-400">{renameError}</p>
              )}
            </div>
          ) : (
            <div className="flex items-center gap-2 flex-1 min-w-0">
              <h1 className="text-lg font-bold text-white truncate">{league.name}</h1>
              {league.isOwner && (
                <button
                  onClick={() => { setNameInput(league.name); setEditingName(true); }}
                  className="flex-shrink-0 p-1 rounded text-slate-500 hover:text-slate-300 transition"
                  title="Editar nombre"
                >
                  <Pencil className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          )}
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-4 sm:px-6 py-8 space-y-6">
        {/* Info de la liga */}
        <div className="relative bg-gradient-to-br from-purple-950/40 via-slate-800/60 to-slate-800/50 border border-purple-700/25 rounded-xl p-5 space-y-4 overflow-hidden">
          <div className="absolute -top-8 -right-8 w-32 h-32 bg-purple-500/10 rounded-full blur-2xl pointer-events-none" />

          <div className="flex items-start justify-between gap-4">
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-3 text-xs text-slate-500 flex-wrap">
                <span className="flex items-center gap-1">
                  <Users className="w-3 h-3" />
                  {league.memberCount} {league.memberCount === 1 ? "miembro" : "miembros"}
                </span>
                <span className="text-slate-700">·</span>
                <span>Creada por <span className="text-slate-400 font-medium">{league.ownerUsername}</span></span>
              </div>

              {/* Código — muy prominente */}
              <p className="text-[10px] text-slate-500 uppercase tracking-widest font-semibold mb-1.5">Código de invitación</p>
              <div className="flex items-center gap-3 flex-wrap">
                <span className="font-mono text-3xl font-black text-purple-300 tracking-[0.2em] drop-shadow-sm">
                  {league.code}
                </span>
                <div className="flex items-center gap-2">
                  <button
                    onClick={copyCode}
                    className={clsx(
                      "flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold transition",
                      copied
                        ? "bg-green-500/20 text-green-400 border border-green-500/30"
                        : "bg-slate-700 hover:bg-slate-600 text-slate-300 hover:text-white border border-slate-600"
                    )}
                  >
                    {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                    {copied ? "Copiado" : "Copiar"}
                  </button>
                  <button
                    onClick={shareInvite}
                    className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold bg-purple-600/30 hover:bg-purple-600/50 text-purple-300 hover:text-purple-200 border border-purple-500/40 transition"
                  >
                    <Share2 className="w-3.5 h-3.5" />
                    Compartir
                  </button>
                </div>
              </div>
              <p className="text-[11px] text-slate-600 mt-2">Compartí este código para que se unan a tu liga</p>
            </div>

            {league.myPosition && (
              <div className="text-center flex-shrink-0">
                <p className="text-[10px] text-slate-500 uppercase tracking-wide mb-1">Tu posición</p>
                <p className="text-4xl font-black text-white">#{league.myPosition}</p>
                <p className="text-[10px] text-slate-600 mt-0.5">en esta liga</p>
              </div>
            )}
          </div>

          {/* Premio */}
          {league.entryFee > 0 && (
            <div className="flex items-center gap-3 bg-yellow-500/10 border border-yellow-500/20 rounded-lg px-4 py-3">
              <Gift className="w-4 h-4 text-yellow-400 flex-shrink-0" />
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-yellow-300">
                  Entrada: ${league.entryFee.toLocaleString("es-AR")} ARS
                </p>
                {league.prizeDescription && (
                  <p className="text-xs text-yellow-500/80 mt-0.5">{league.prizeDescription}</p>
                )}
              </div>
              <p className="text-xs text-yellow-500/60 flex-shrink-0 font-semibold">
                Pozo: ${(league.entryFee * league.memberCount).toLocaleString("es-AR")}
              </p>
            </div>
          )}
        </div>

        {/* Error de pago */}
        {paidError && (
          <div className="flex items-center gap-3 bg-red-500/10 border border-red-500/30 rounded-xl px-4 py-3">
            <span className="text-red-400 text-lg">⚠️</span>
            <p className="text-sm text-red-300">{paidError}</p>
          </div>
        )}

        {/* Banner pago pendiente (solo para el usuario logueado si no pagó) */}
        {league.entryFee > 0 && (() => {
          const myEntry = league.ranking.find((r) => r.userId === user?.id);
          return myEntry && !myEntry.paid ? (
            <div className="flex items-center gap-3 bg-orange-500/10 border border-orange-500/30 rounded-xl px-4 py-3">
              <span className="text-orange-400 text-lg">⏳</span>
              <p className="text-sm text-orange-300">
                Tu pago está <strong>pendiente de confirmación</strong> por el dueño de la liga.
              </p>
            </div>
          ) : null;
        })()}

        {/* Ranking */}
        <div className="bg-slate-800/50 border border-slate-700 rounded-xl overflow-hidden">
          <div className="px-5 py-3 border-b border-slate-700 flex items-center gap-2">
            <Trophy className="w-4 h-4 text-yellow-400" />
            <h2 className="text-sm font-bold text-white">Ranking</h2>
          </div>

          <div className="divide-y divide-slate-700/60">
            {league.ranking.map((entry) => {
              const isMe = entry.userId === user?.id;
              return (
                <div
                  key={entry.userId}
                  className={clsx(
                    "flex items-center gap-4 px-5 py-3.5 transition",
                    isMe ? "bg-blue-600/10 border-l-2 border-blue-500" : "hover:bg-slate-700/20"
                  )}
                >
                  {/* Posición */}
                  <div className="w-8 text-center flex-shrink-0">
                    {entry.position <= 3 ? (
                      <span className="text-lg">
                        {entry.position === 1 ? "🥇" : entry.position === 2 ? "🥈" : "🥉"}
                      </span>
                    ) : (
                      <span className="text-sm font-bold text-slate-500">#{entry.position}</span>
                    )}
                  </div>

                  {/* Usuario */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span className={clsx("text-sm font-semibold truncate", isMe ? "text-blue-300" : "text-white")}>
                        {entry.username}
                      </span>
                      {isMe && <span className="text-[10px] text-blue-400 font-medium">(vos)</span>}
                      {entry.username === league.ownerUsername && (
                        <Crown className="w-3 h-3 text-yellow-400 flex-shrink-0" />
                      )}
                    </div>
                    <div className="flex items-center gap-3 mt-0.5">
                      <span className="text-[11px] text-slate-500 flex items-center gap-1">
                        <Target className="w-3 h-3" />
                        {entry.matchesPredicted} pred.
                      </span>
                      <span className="text-[11px] text-slate-500">
                        {entry.correctResults} exactos
                      </span>
                    </div>
                  </div>

                  {/* Pago */}
                  {league.entryFee > 0 && (
                    <div className="flex-shrink-0">
                      {league.isOwner ? (
                        <button
                          onClick={() => paidMutation.mutate({ memberId: entry.userId, paid: !entry.paid })}
                          disabled={pendingMemberId === entry.userId}
                          className={clsx(
                            "text-[11px] font-medium px-2 py-1 rounded-lg border transition",
                            pendingMemberId === entry.userId
                              ? "opacity-50 cursor-not-allowed bg-slate-700/60 text-slate-500 border-slate-600"
                              : entry.paid
                                ? "bg-green-500/15 text-green-400 border-green-500/30 hover:bg-red-500/15 hover:text-red-400 hover:border-red-500/30"
                                : "bg-slate-700/60 text-slate-500 border-slate-600 hover:bg-green-500/15 hover:text-green-400 hover:border-green-500/30"
                          )}
                          title={entry.paid ? "Marcar como pendiente" : "Confirmar pago"}
                        >
                          {pendingMemberId === entry.userId ? "…" : entry.paid ? "✓ Pagó" : "⏳ Pendiente"}
                        </button>
                      ) : (
                        <span className={clsx(
                          "text-[11px] font-medium px-2 py-1 rounded-lg border",
                          entry.paid
                            ? "bg-green-500/15 text-green-400 border-green-500/30"
                            : "bg-slate-700/60 text-slate-500 border-slate-600"
                        )}>
                          {entry.paid ? "✓ Pagó" : "⏳ Pendiente"}
                        </span>
                      )}
                    </div>
                  )}

                  {/* Puntos */}
                  <div className="flex-shrink-0 text-right">
                    <span className={clsx(
                      "text-lg font-black",
                      entry.position === 1 ? "text-yellow-400" : isMe ? "text-blue-300" : "text-white"
                    )}>
                      {entry.totalPoints}
                    </span>
                    <span className="text-xs text-slate-500 ml-1">pts</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </main>
    </div>
  );
}
