import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuthStore } from "../store/authStore";
import { api } from "../store/authStore";
import { teamFlagCode } from "../utils/teamFlags";
import { formatMatchDate } from "../utils/dateUtils";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  Trophy, Target, TrendingUp, LogOut,
  AlertCircle, MapPin, Send, Info, CheckCircle2, Clock, Settings, Users, Pencil, X,
  Hash, Plus, Crown,
} from "lucide-react";
import clsx from "clsx";

// ── Tipos ─────────────────────────────────────────────────────────────────────

interface Match {
  id: string;
  homeTeam: string;
  awayTeam: string;
  scheduledDate: string;
  phase: string;
  group: string | null;
  stadium: string | null;
  result: { homeGoals: number | null; awayGoals: number | null; penaltyWinner?: string | null };
  isPlayed: boolean;
  userPrediction: {
    id: string;
    predictedHomeGoals: number;
    predictedAwayGoals: number;
    penaltyPick?: string | null;
    pointsEarned: number;
  } | null;
}

interface ScoreData {
  user: { username: string };
  score: {
    totalPoints: number;
    position: number;
    matchesPredicted: number;
    correctResults: number;
    accuracy: string;
  };
}

interface RankingEntry {
  position: number;
  username: string;
  totalPoints: number;
  correctResults: number;
}

interface PredictionInput {
  home: string;
  away: string;
  penaltyPick?: "home" | "away";
}

// ── Helpers ───────────────────────────────────────────────────────────────────

type Jornada = {
  key: string;
  label: string;
  dateRange: string;
  upcoming: Match[];
  played: Match[];
};

function groupByJornada(matches: Match[]): Jornada[] {
  const meta: Record<string, Omit<Jornada, "key">> = {
    J1: { label: "Jornada 1", dateRange: "11 – 15 Jun", upcoming: [], played: [] },
    J2: { label: "Jornada 2", dateRange: "19 – 23 Jun", upcoming: [], played: [] },
    J3: { label: "Jornada 3", dateRange: "26 Jun – 2 Jul", upcoming: [], played: [] },
  };

  const getKey = (date: Date) => {
    const m = date.getUTCMonth() + 1;
    const d = date.getUTCDate();
    if (m === 6 && d <= 16) return "J1";
    if (m === 6 && d <= 24) return "J2";
    return "J3";
  };

  for (const match of matches) {
    const key = getKey(new Date(match.scheduledDate));
    const group = meta[key];
    if (!group) continue;
    if (match.isPlayed) group.played.push(match);
    else group.upcoming.push(match);
  }

  return Object.entries(meta)
    .filter(([, g]) => g.upcoming.length > 0 || g.played.length > 0)
    .map(([key, g]) => ({ key, ...g }));
}

// Para fases eliminatorias simplemente separa jugados/próximos sin agrupar por semana
function splitPlayedUpcoming(matches: Match[]) {
  return {
    upcoming: matches.filter((m) => !m.isPlayed),
    played: matches.filter((m) => m.isPlayed),
  };
}

// ── Countdown hook ────────────────────────────────────────────────────────────

function useCountdown(date: Date) {
  const [ms, setMs] = useState(() => date.getTime() - Date.now());
  useEffect(() => {
    const id = setInterval(() => setMs(date.getTime() - Date.now()), 1000);
    return () => clearInterval(id);
  }, [date]);
  const total = Math.max(0, ms);
  return {
    hours: Math.floor(total / 3_600_000),
    minutes: Math.floor((total % 3_600_000) / 60_000),
    seconds: Math.floor((total % 60_000) / 1000),
    expired: ms <= 0,
  };
}

function NextMatchBanner({ matches }: { matches: Match[] }) {
  const upcoming = [...matches]
    .filter((m) => !m.isPlayed)
    .sort((a, b) => new Date(a.scheduledDate).getTime() - new Date(b.scheduledDate).getTime());

  const next = upcoming[0] ?? null;

  // Comparar por fecha en ART (UTC-3) para no partir el día a medianoche UTC
  const toARTDate = (d: Date) =>
    new Date(d.getTime() - 3 * 60 * 60 * 1000).toISOString().slice(0, 10);

  const nextDay = next ? toARTDate(new Date(next.scheduledDate)) : null;
  const dayMatches = nextDay
    ? upcoming.filter((m) => toARTDate(new Date(m.scheduledDate)) === nextDay)
    : [];

  const cutoff = next
    ? new Date(new Date(next.scheduledDate).getTime() - 2 * 60 * 60 * 1000)
    : new Date(0);
  const { hours, minutes, seconds, expired } = useCountdown(cutoff);

  if (!next || expired) return null;

  const pad = (n: number) => String(n).padStart(2, "0");

  return (
    <div className="mb-5 bg-gradient-to-r from-blue-900/50 via-blue-800/30 to-slate-800/40 border border-blue-600/30 rounded-xl p-4">
      {/* Header con countdown */}
      <div className="flex items-center justify-between gap-4 mb-3">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-blue-500/20 flex items-center justify-center text-base flex-shrink-0">
            ⚽
          </div>
          <p className="text-[11px] text-blue-400 font-semibold uppercase tracking-wide">
            Próxima fecha · cierra en
          </p>
        </div>
        <div className="flex items-center gap-1 flex-shrink-0">
          {([{ val: hours, label: "hs" }, { val: minutes, label: "min" }, { val: seconds, label: "seg" }] as const).map(({ val, label }) => (
            <div key={label} className="flex flex-col items-center">
              <div className="bg-slate-900/80 border border-blue-700/30 rounded-lg px-2 py-1 min-w-[38px] text-center">
                <span className="text-sm font-black text-white font-mono tabular-nums">{pad(val)}</span>
              </div>
              <span className="text-[9px] text-slate-500 mt-0.5">{label}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Partidos del día */}
      <div className="space-y-2">
        {dayMatches.map((m) => (
          <div key={m.id} className="flex items-center gap-2 bg-slate-900/30 rounded-lg px-3 py-2">
            <span className={`fi fi-${teamFlagCode(m.homeTeam)} text-sm`} />
            <span className="text-xs font-bold text-white">{m.homeTeam}</span>
            <span className="text-slate-600 text-[10px] font-bold mx-1">vs</span>
            <span className="text-xs font-bold text-white">{m.awayTeam}</span>
            <span className={`fi fi-${teamFlagCode(m.awayTeam)} text-sm`} />
            {m.userPrediction && (
              <span className="ml-auto text-[10px] text-green-400 font-semibold">✓ predicho</span>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

// ── Dashboard ─────────────────────────────────────────────────────────────────

export default function Dashboard() {
  const { user, logout } = useAuthStore();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  function handleLogout() {
    logout();
    navigate("/");
  }
  const [selectedPhase, setSelectedPhase] = useState("groups");
  const [selectedGroup, setSelectedGroup] = useState<string | null>(null);
  const [predictionInputs, setPredictionInputs] = useState<Record<string, PredictionInput>>({});
  const [editingPredictions, setEditingPredictions] = useState<Set<string>>(new Set());

  const { data: matchesData, isLoading: matchesLoading } = useQuery({
    queryKey: ["matches", selectedPhase],
    queryFn: async () => {
      const { data } = await api.get(`/matches/phase/${selectedPhase}`);
      return data;
    },
  });

  const { data: scoreData, isLoading: scoreLoading } = useQuery({
    queryKey: ["score"],
    queryFn: async () => {
      const { data } = await api.get("/scores/me");
      return data as ScoreData;
    },
  });

  const { data: rankingData } = useQuery({
    queryKey: ["ranking"],
    queryFn: async () => {
      const { data } = await api.get("/scores/ranking?limit=10");
      return data;
    },
  });

  const { data: myLeagues = [] } = useQuery<{ id: string; name: string; memberCount: number; isOwner: boolean }[]>({
    queryKey: ["leagues"],
    queryFn: async () => (await api.get("/leagues")).data,
  });

  const predictMutation = useMutation({
    mutationFn: async ({ matchId, home, away, penaltyPick }: { matchId: string; home: number; away: number; penaltyPick?: "home" | "away" }) => {
      const { data } = await api.post("/predictions", {
        matchId,
        predictedHomeGoals: home,
        predictedAwayGoals: away,
        penaltyPick: penaltyPick ?? null,
      });
      return data;
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ["matches", selectedPhase] });
      queryClient.invalidateQueries({ queryKey: ["score"] });
      setPredictionInputs((prev) => { const next = { ...prev }; delete next[variables.matchId]; return next; });
    },
  });

  const updateMutation = useMutation({
    mutationFn: async ({ predictionId, home, away, penaltyPick }: { predictionId: string; matchId: string; home: number; away: number; penaltyPick?: "home" | "away" }) => {
      const { data } = await api.patch(`/predictions/${predictionId}`, {
        predictedHomeGoals: home,
        predictedAwayGoals: away,
        penaltyPick: penaltyPick ?? null,
      });
      return data;
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ["matches", selectedPhase] });
      queryClient.invalidateQueries({ queryKey: ["score"] });
      setPredictionInputs((prev) => { const next = { ...prev }; delete next[variables.matchId]; return next; });
      setEditingPredictions((prev) => { const next = new Set(prev); next.delete(variables.matchId); return next; });
    },
  });

  const handlePredictionInput = (matchId: string, side: "home" | "away", value: string) => {
    setPredictionInputs((prev) => ({
      ...prev,
      [matchId]: { ...prev[matchId], [side]: value },
    }));
  };

  const handlePenaltyPick = (matchId: string, pick: "home" | "away") => {
    setPredictionInputs((prev) => ({
      ...prev,
      [matchId]: { ...prev[matchId], penaltyPick: pick },
    }));
  };

  const handleEditPrediction = (matchId: string, currentHome: number, currentAway: number, currentPenaltyPick?: string | null) => {
    setPredictionInputs((prev) => ({
      ...prev,
      [matchId]: { home: String(currentHome), away: String(currentAway), penaltyPick: currentPenaltyPick as "home" | "away" | undefined },
    }));
    setEditingPredictions((prev) => new Set([...prev, matchId]));
  };

  const cancelEditPrediction = (matchId: string) => {
    setPredictionInputs((prev) => { const next = { ...prev }; delete next[matchId]; return next; });
    setEditingPredictions((prev) => { const next = new Set(prev); next.delete(matchId); return next; });
  };

  const submitPrediction = (matchId: string) => {
    const inputs = predictionInputs[matchId];
    if (inputs?.home === "" || inputs?.home === undefined) return;
    if (inputs?.away === "" || inputs?.away === undefined) return;
    const match = allMatches.find((m) => m.id === matchId);
    if (match?.userPrediction && editingPredictions.has(matchId)) {
      updateMutation.mutate({ predictionId: match.userPrediction.id, matchId, home: parseInt(inputs.home), away: parseInt(inputs.away), penaltyPick: inputs.penaltyPick });
    } else {
      predictMutation.mutate({ matchId, home: parseInt(inputs.home), away: parseInt(inputs.away), penaltyPick: inputs.penaltyPick });
    }
  };

  const phases = [
    { id: "groups", label: "Grupos" },
    { id: "round32", label: "Ronda 32" },
    { id: "round16", label: "Octavos" },
    { id: "quarterfinals", label: "Cuartos" },
    { id: "semifinals", label: "Semis" },
    { id: "third_place", label: "3° Puesto" },
    { id: "final", label: "Final" },
  ];

  const groups = ["A","B","C","D","E","F","G","H","I","J","K","L"];

  const allMatches: Match[] = matchesData?.matches ?? [];
  const filtered = selectedPhase === "groups" && selectedGroup
    ? allMatches.filter((m) => m.group === selectedGroup)
    : allMatches;

  const jornadas = selectedPhase === "groups" ? groupByJornada(filtered) : null;
  const { upcoming: knockoutUpcoming, played: knockoutPlayed } =
    selectedPhase !== "groups" ? splitPlayedUpcoming(filtered) : { upcoming: [], played: [] };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
      {/* Header */}
      <header className="bg-slate-800/50 backdrop-blur-md border-b border-slate-700 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <span className="text-2xl">🏆</span>
              <h1 className="text-xl font-bold text-white">Mundial 2026</h1>
            </div>
            <div className="flex items-center gap-3">
              {user?.isAdmin && (
                <Link
                  to="/admin"
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-red-600/20 hover:bg-red-600/30 text-red-300 hover:text-red-200 transition text-sm font-medium"
                >
                  <Settings className="w-4 h-4" />
                  <span className="hidden sm:inline">Admin</span>
                </Link>
              )}
              <Link
                to="/stats"
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-700/50 hover:bg-slate-700 text-slate-300 hover:text-white transition text-sm font-medium"
              >
                <TrendingUp className="w-4 h-4" />
                <span className="hidden sm:inline">Mis stats</span>
              </Link>
              <Link
                to="/info"
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-700/50 hover:bg-slate-700 text-slate-300 hover:text-white transition text-sm font-medium"
              >
                <Info className="w-4 h-4" />
                <span className="hidden sm:inline">Cómo jugar</span>
              </Link>
              <div className="text-right hidden sm:block">
                <p className="text-xs text-slate-400">Bienvenido</p>
                <p className="text-sm font-semibold text-white">{user?.username}</p>
              </div>
              <button
                onClick={handleLogout}
                className="p-2 rounded-lg bg-red-500/20 hover:bg-red-500/30 text-red-400 transition"
              >
                <LogOut className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Stats */}
        {!scoreLoading && (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-8">
            <StatCard icon={<Trophy className="w-5 h-5" />} label="Posición" value={`#${scoreData?.score.position ?? "-"}`} color="from-purple-500 to-pink-500" />
            <StatCard icon={<TrendingUp className="w-5 h-5" />} label="Puntos" value={scoreData?.score.totalPoints.toString() ?? "0"} color="from-blue-500 to-cyan-500" />
            <StatCard icon={<Target className="w-5 h-5" />} label="Predicciones" value={scoreData?.score.matchesPredicted.toString() ?? "0"} color="from-green-500 to-emerald-500" />
            <StatCard icon={<TrendingUp className="w-5 h-5" />} label="Precisión" value={`${scoreData?.score.accuracy ?? "0"}%`} color="from-yellow-500 to-orange-500" />
          </div>
        )}

        {/* Ligas — solo visible en mobile, arriba de los partidos */}
        <div className="lg:hidden mb-6">
          <LigasCard leagues={myLeagues} />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Matches */}
          <div className="lg:col-span-2">
            {/* Countdown banner */}
            <NextMatchBanner matches={allMatches} />

            {/* Phase selector */}
            <div className="mb-4 flex gap-2 flex-wrap">
              {phases.map((p) => (
                <button
                  key={p.id}
                  onClick={() => { setSelectedPhase(p.id); setSelectedGroup(null); }}
                  className={clsx(
                    "px-4 py-2 rounded-lg font-medium transition text-sm",
                    selectedPhase === p.id ? "bg-blue-500 text-white" : "bg-slate-700/50 text-slate-300 hover:bg-slate-700"
                  )}
                >
                  {p.label}
                </button>
              ))}
            </div>

            {/* Group filter */}
            {selectedPhase === "groups" && (
              <div className="mb-5 flex gap-1.5 overflow-x-auto pb-1">
                <button
                  onClick={() => setSelectedGroup(null)}
                  className={clsx(
                    "flex-shrink-0 px-3 py-1 rounded-md text-xs font-semibold transition",
                    selectedGroup === null ? "bg-slate-500 text-white" : "bg-slate-700/40 text-slate-400 hover:bg-slate-700"
                  )}
                >
                  Todos
                </button>
                {groups.map((g) => (
                  <button
                    key={g}
                    onClick={() => setSelectedGroup(g)}
                    className={clsx(
                      "flex-shrink-0 px-3 py-1 rounded-md text-xs font-semibold transition",
                      selectedGroup === g ? "bg-blue-600 text-white" : "bg-slate-700/40 text-slate-400 hover:bg-slate-700"
                    )}
                  >
                    Grupo {g}
                  </button>
                ))}
              </div>
            )}

            {/* Content */}
            {matchesLoading ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {[1,2,3,4].map((i) => (
                  <div key={i} className="h-48 bg-slate-700/50 rounded-xl animate-pulse" />
                ))}
              </div>
            ) : filtered.length === 0 ? (
              <div className="text-center py-12">
                <AlertCircle className="w-12 h-12 text-slate-500 mx-auto mb-3" />
                <p className="text-slate-400">No hay partidos en esta fase</p>
              </div>
            ) : selectedPhase === "groups" ? (
              /* ── Grupos: agrupado por jornada ── */
              <div className="space-y-8">
                {jornadas!.map((jornada) => (
                  <div key={jornada.key}>
                    {/* Jornada header */}
                    <div className="flex items-center gap-3 mb-4">
                      <h2 className="text-base font-bold text-white">{jornada.label}</h2>
                      <span className="text-xs text-slate-500 font-medium">{jornada.dateRange}</span>
                      <div className="flex-1 h-px bg-slate-700" />
                    </div>

                    {/* Próximos */}
                    {jornada.upcoming.length > 0 && (
                      <>
                        <div className="flex items-center gap-2 mb-3">
                          <Clock className="w-3.5 h-3.5 text-blue-400" />
                          <span className="text-xs font-semibold text-blue-400 uppercase tracking-wide">Por jugar</span>
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
                          {jornada.upcoming.map((match) => (
                            <MatchCard
                              key={match.id}
                              match={match}
                              predictionInput={predictionInputs[match.id]}
                              onInputChange={handlePredictionInput}
                              onPenaltyPick={handlePenaltyPick}
                              onSubmit={submitPrediction}
                              onEdit={handleEditPrediction}
                              onCancelEdit={cancelEditPrediction}
                              isEditing={editingPredictions.has(match.id)}
                              isSubmitting={(predictMutation.isPending || updateMutation.isPending) && (predictMutation.variables?.matchId === match.id || updateMutation.variables?.matchId === match.id)}
                            />
                          ))}
                        </div>
                      </>
                    )}

                    {/* Jugados */}
                    {jornada.played.length > 0 && (
                      <>
                        <div className="flex items-center gap-2 mb-3">
                          <CheckCircle2 className="w-3.5 h-3.5 text-slate-500" />
                          <span className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Jugados</span>
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          {jornada.played.map((match) => (
                            <MatchCard
                              key={match.id}
                              match={match}
                              predictionInput={predictionInputs[match.id]}
                              onInputChange={handlePredictionInput}
                              onPenaltyPick={handlePenaltyPick}
                              onSubmit={submitPrediction}
                              onEdit={handleEditPrediction}
                              onCancelEdit={cancelEditPrediction}
                              isEditing={editingPredictions.has(match.id)}
                              isSubmitting={false}
                            />
                          ))}
                        </div>
                      </>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              /* ── Eliminatorias: próximos + jugados ── */
              <div className="space-y-8">
                {knockoutUpcoming.length > 0 && (
                  <div>
                    <div className="flex items-center gap-2 mb-4">
                      <Clock className="w-3.5 h-3.5 text-blue-400" />
                      <span className="text-xs font-semibold text-blue-400 uppercase tracking-wide">Por jugar</span>
                      <div className="flex-1 h-px bg-slate-700" />
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {knockoutUpcoming.map((match) => (
                        <MatchCard
                          key={match.id}
                          match={match}
                          predictionInput={predictionInputs[match.id]}
                          onInputChange={handlePredictionInput}
                          onPenaltyPick={handlePenaltyPick}
                          onSubmit={submitPrediction}
                          onEdit={handleEditPrediction}
                          onCancelEdit={cancelEditPrediction}
                          isEditing={editingPredictions.has(match.id)}
                          isSubmitting={(predictMutation.isPending || updateMutation.isPending) && (predictMutation.variables?.matchId === match.id || updateMutation.variables?.matchId === match.id)}
                        />
                      ))}
                    </div>
                  </div>
                )}
                {knockoutPlayed.length > 0 && (
                  <div>
                    <div className="flex items-center gap-2 mb-4">
                      <CheckCircle2 className="w-3.5 h-3.5 text-slate-500" />
                      <span className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Jugados</span>
                      <div className="flex-1 h-px bg-slate-700" />
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {knockoutPlayed.map((match) => (
                        <MatchCard
                          key={match.id}
                          match={match}
                          predictionInput={predictionInputs[match.id]}
                          onInputChange={handlePredictionInput}
                          onPenaltyPick={handlePenaltyPick}
                          onSubmit={submitPrediction}
                          onEdit={handleEditPrediction}
                          onCancelEdit={cancelEditPrediction}
                          isEditing={editingPredictions.has(match.id)}
                          isSubmitting={false}
                        />
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Sidebar derecha */}
          <div className="lg:col-span-1 space-y-4">

            {/* Ligas — solo visible en desktop (en mobile se muestra arriba) */}
            <div className="hidden lg:block">
              <LigasCard leagues={myLeagues} />
            </div>

            {/* Ranking */}
            <div className="bg-slate-800/50 border border-slate-700 rounded-xl p-5 lg:sticky lg:top-24">
              <h2 className="text-base font-bold text-white mb-4 flex items-center gap-2">
                <Trophy className="w-5 h-5 text-yellow-400" />
                Top 10 Ranking
              </h2>
              {rankingData?.ranking?.length > 0 ? (
                <div className="space-y-1.5">
                  {(() => {
                    const maxPts = rankingData.ranking[0]?.totalPoints || 1;
                    return rankingData.ranking.map((entry: RankingEntry, index: number) => {
                      const isMe = entry.username === user?.username;
                      const pct = Math.round((entry.totalPoints / maxPts) * 100);
                      const barColor = index === 0 ? "bg-yellow-400" : index === 1 ? "bg-gray-400" : index === 2 ? "bg-orange-400" : isMe ? "bg-blue-500" : "bg-slate-500";
                      return (
                        <div
                          key={entry.position}
                          className={clsx(
                            "rounded-lg p-2.5",
                            index === 0 && "bg-yellow-500/20 border border-yellow-500/30",
                            index === 1 && "bg-gray-400/10 border border-gray-500/20",
                            index === 2 && "bg-orange-500/10 border border-orange-500/20",
                            index > 2 && "bg-slate-700/40",
                            isMe && "ring-1 ring-blue-500/50"
                          )}
                        >
                          <div className="flex items-center justify-between mb-1.5">
                            <div className="flex items-center gap-2">
                              <span className="w-6 text-center text-sm">
                                {index === 0 ? "🥇" : index === 1 ? "🥈" : index === 2 ? "🥉" : <span className="font-bold text-slate-400 text-xs">#{entry.position}</span>}
                              </span>
                              <div>
                                <p className={clsx("text-sm font-semibold leading-tight", isMe ? "text-blue-300" : "text-white")}>
                                  {entry.username}
                                  {isMe && <span className="ml-1 text-[10px] text-blue-400 font-normal">tú</span>}
                                </p>
                                <p className="text-[11px] text-slate-500">{entry.correctResults} exactas</p>
                              </div>
                            </div>
                            <span className="text-sm font-bold text-slate-200 tabular-nums">{entry.totalPoints}pts</span>
                          </div>
                          <div className="h-1 bg-slate-700/80 rounded-full overflow-hidden">
                            <div className={clsx("h-full rounded-full", barColor)} style={{ width: `${pct}%` }} />
                          </div>
                        </div>
                      );
                    });
                  })()}
                </div>
              ) : (
                <p className="text-slate-500 text-center py-4 text-sm">Sin predicciones aún</p>
              )}
            </div>

            {/* Cafecito */}
            {import.meta.env.VITE_CAFECITO_USER && (
              <div className="bg-slate-800/50 border border-slate-700/60 rounded-xl p-4">
                <p className="text-xs font-semibold text-slate-300 mb-1">¿Te gustó el prode?</p>
                <p className="text-[11px] text-slate-500 mb-3 leading-relaxed">
                  Cafecito es una plataforma argentina para apoyar a creadores independientes. Si querés colaborar con el proyecto, podés invitarme un café — es completamente voluntario.
                </p>
                <a
                  href={`https://cafecito.app/${import.meta.env.VITE_CAFECITO_USER}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-center gap-2 w-full px-4 py-2.5 rounded-lg bg-[#FF5A5A]/10 hover:bg-[#FF5A5A]/20 border border-[#FF5A5A]/30 text-[#FF8080] hover:text-[#FF5A5A] text-sm font-medium transition"
                >
                  ☕ Invitame un café en Cafecito
                </a>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}

// ── LigasCard ─────────────────────────────────────────────────────────────────

function LigasCard({ leagues }: { leagues: { id: string; name: string; memberCount: number; isOwner?: boolean }[] }) {
  return (
    <div className="relative bg-gradient-to-br from-purple-950/50 via-slate-800/60 to-slate-800/50 border border-purple-700/30 rounded-xl p-5 overflow-hidden">
      <div className="absolute -top-8 -right-8 w-28 h-28 bg-purple-500/10 rounded-full blur-2xl pointer-events-none" />

      <div className="flex items-center justify-between mb-3">
        <h2 className="text-base font-bold text-white flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-purple-500/20 flex items-center justify-center flex-shrink-0">
            <Users className="w-4 h-4 text-purple-400" />
          </div>
          Mis Ligas
        </h2>
        <Link to="/leagues" className="text-xs text-purple-400 hover:text-purple-300 transition font-medium">
          Ver todas →
        </Link>
      </div>

      {leagues.length === 0 ? (
        <div className="py-1">
          <p className="text-xs text-slate-400 mb-3 leading-relaxed">
            Jugá con amigos en tu propio ranking privado. Acordá lo que quieran entre ustedes.
          </p>
          <div className="flex gap-2">
            <Link
              to="/leagues?open=join"
              className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg bg-slate-700/60 hover:bg-slate-700 border border-slate-600 text-slate-300 text-xs font-semibold transition"
            >
              <Hash className="w-3.5 h-3.5" />
              Unirme
            </Link>
            <Link
              to="/leagues?open=create"
              className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg bg-purple-600/30 hover:bg-purple-600/50 border border-purple-500/40 text-purple-300 text-xs font-semibold transition"
            >
              <Plus className="w-3.5 h-3.5" />
              Crear liga
            </Link>
          </div>
        </div>
      ) : (
        <div className="space-y-1.5">
          {leagues.slice(0, 3).map((league) => (
            <Link
              key={league.id}
              to={`/leagues/${league.id}`}
              className="flex items-center gap-2.5 p-2.5 rounded-lg bg-slate-700/30 hover:bg-purple-900/30 border border-transparent hover:border-purple-700/30 transition"
            >
              {league.isOwner && <Crown className="w-3 h-3 text-yellow-400 flex-shrink-0" />}
              <span className="text-sm font-medium text-white truncate flex-1">{league.name}</span>
              <span className="text-[11px] text-slate-500 flex-shrink-0 flex items-center gap-1">
                <Users className="w-2.5 h-2.5" />
                {league.memberCount}
              </span>
            </Link>
          ))}
          {leagues.length > 3 && (
            <p className="text-xs text-slate-600 text-center py-0.5">+{leagues.length - 3} más</p>
          )}
          <Link
            to="/leagues?open=create"
            className="flex items-center justify-center gap-1.5 w-full mt-2 pt-2.5 border-t border-slate-700/50 text-xs text-purple-400 hover:text-purple-300 transition font-medium"
          >
            <Plus className="w-3.5 h-3.5" />
            Crear otra liga
          </Link>
        </div>
      )}
    </div>
  );
}

// ── MatchCard ─────────────────────────────────────────────────────────────────

interface MatchCardProps {
  match: Match;
  predictionInput: PredictionInput | undefined;
  onInputChange: (matchId: string, side: "home" | "away", value: string) => void;
  onPenaltyPick: (matchId: string, pick: "home" | "away") => void;
  onSubmit: (matchId: string) => void;
  onEdit: (matchId: string, home: number, away: number, penaltyPick?: string | null) => void;
  onCancelEdit: (matchId: string) => void;
  isSubmitting: boolean;
  isEditing: boolean;
}

function getPtsStyle(pts: number) {
  if (pts === 12) return { border: "border-green-500/40", text: "text-green-400" };
  if (pts >= 5)   return { border: "border-blue-500/40",  text: "text-blue-400" };
  if (pts > 0)    return { border: "border-yellow-500/40", text: "text-yellow-400" };
  if (pts === 0)  return { border: "border-slate-600",    text: "text-slate-500" };
  return          { border: "border-slate-700",           text: "text-slate-500" };
}

function MatchCard({ match, predictionInput, onInputChange, onPenaltyPick, onSubmit, onEdit, onCancelEdit, isSubmitting, isEditing }: MatchCardProps) {
  const cutoff = new Date(new Date(match.scheduledDate).getTime() - 2 * 60 * 60 * 1000);
  const isClosed = new Date() > cutoff;
  const canPredict = !match.isPlayed && (!match.userPrediction || isEditing) && !isClosed;
  const isKnockout = !match.group;

  const homeVal = predictionInput?.home ?? "";
  const awayVal = predictionInput?.away ?? "";
  const isDraw = homeVal !== "" && awayVal !== "" && parseInt(homeVal) === parseInt(awayVal);
  const needsPenaltyPick = isKnockout && isDraw;
  const inputValid = homeVal !== "" && awayVal !== ""
    && (!needsPenaltyPick || predictionInput?.penaltyPick !== undefined);

  const pts = match.userPrediction?.pointsEarned ?? -1;
  const { border: ptsBorder, text: ptsText } = getPtsStyle(pts);

  return (
    <div className={clsx(
      "bg-slate-800/50 border rounded-xl p-4 flex flex-col gap-3 hover:bg-slate-800/70 transition h-full",
      match.userPrediction ? ptsBorder : "border-slate-700"
    )}>
      {/* Grupo + fecha */}
      <div className="flex items-center justify-between text-xs">
        {match.group ? (
          <span className="font-bold bg-blue-600/20 text-blue-300 border border-blue-600/30 px-2 py-0.5 rounded">
            Grupo {match.group}
          </span>
        ) : <span />}
        <span className="text-slate-500">
          {formatMatchDate(new Date(match.scheduledDate))}
        </span>
      </div>

      {/* Equipos + resultado */}
      <div className="flex items-center gap-1">
        <div className="flex-1 text-center">
          <span className={`fi fi-${teamFlagCode(match.homeTeam)} text-4xl drop-shadow-md`} />
          <p className="font-bold text-white text-xs leading-tight mt-1.5">{match.homeTeam}</p>
        </div>
        <div className="px-1 text-center min-w-[52px]">
          {match.isPlayed ? (
            <div className="text-center">
              <p className="text-2xl font-black text-white tracking-tight">
                {match.result.homeGoals} – {match.result.awayGoals}
              </p>
              {match.result.penaltyWinner && (
                <p className="text-[10px] text-slate-500 mt-0.5">
                  pen. {match.result.penaltyWinner === "home" ? match.homeTeam : match.awayTeam}
                </p>
              )}
            </div>
          ) : (
            <div className="flex flex-col items-center gap-1">
              <div className="w-7 h-px bg-slate-600" />
              <span className="text-[11px] font-black text-slate-500 tracking-widest">VS</span>
              <div className="w-7 h-px bg-slate-600" />
            </div>
          )}
        </div>
        <div className="flex-1 text-center">
          <span className={`fi fi-${teamFlagCode(match.awayTeam)} text-4xl drop-shadow-md`} />
          <p className="font-bold text-white text-xs leading-tight mt-1.5">{match.awayTeam}</p>
        </div>
      </div>

      {/* Estadio */}
      {match.stadium && (
        <div className="flex items-center gap-1.5">
          <MapPin className="w-3 h-3 text-slate-600 flex-shrink-0" />
          <p className="text-[11px] text-slate-500 truncate">{match.stadium}</p>
        </div>
      )}

      {/* Estado de predicción */}
      <div className="mt-auto">
        {match.userPrediction && !isEditing ? (
          <div className="flex items-center justify-between bg-slate-700/30 rounded-lg px-3 py-2">
            <div>
              <span className="text-xs text-slate-400">Tu predicción</span>
              {match.userPrediction.penaltyPick && (
                <p className="text-[10px] text-slate-500">
                  pen. {match.userPrediction.penaltyPick === "home" ? match.homeTeam : match.awayTeam}
                </p>
              )}
            </div>
            <div className="flex items-center gap-2">
              <span className="font-bold text-slate-200 text-sm">
                {match.userPrediction.predictedHomeGoals} - {match.userPrediction.predictedAwayGoals}
              </span>
              {match.isPlayed && (
                <span className={clsx("text-xs font-bold", ptsText)}>
                  +{pts}pts
                </span>
              )}
              {!match.isPlayed && !isClosed && (
                <button
                  onClick={() => onEdit(match.id, match.userPrediction!.predictedHomeGoals, match.userPrediction!.predictedAwayGoals, match.userPrediction!.penaltyPick)}
                  className="p-1 rounded text-slate-500 hover:text-blue-400 hover:bg-blue-500/10 transition"
                  title="Editar predicción"
                >
                  <Pencil className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>
        ) : isClosed && !match.isPlayed && !isEditing ? (
          <p className="text-[11px] text-slate-600 italic text-center">
            Predicciones cerradas — menos de 2 hs
          </p>
        ) : match.isPlayed ? (
          <p className="text-[11px] text-slate-600 text-center">Sin predicción</p>
        ) : (
          /* Formulario */
          <div className="flex flex-col gap-2">
            {isEditing && (
              <div className="flex items-center justify-between mb-0.5">
                <span className="text-[11px] text-blue-400 font-medium">Editando predicción</span>
                <button onClick={() => onCancelEdit(match.id)} className="text-slate-500 hover:text-slate-300 transition">
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            )}
            <div className="flex items-center gap-2">
              <input
                type="number" min="0" max="20"
                value={homeVal}
                onChange={(e) => onInputChange(match.id, "home", e.target.value)}
                placeholder="0"
                className={clsx(
                  "w-12 text-center bg-slate-700 border border-slate-600 rounded-lg py-1.5",
                  "text-white font-bold text-base outline-none",
                  "focus:border-blue-500 focus:ring-1 focus:ring-blue-500/30"
                )}
              />
              <span className="text-slate-500 font-bold">-</span>
              <input
                type="number" min="0" max="20"
                value={awayVal}
                onChange={(e) => onInputChange(match.id, "away", e.target.value)}
                placeholder="0"
                className={clsx(
                  "w-12 text-center bg-slate-700 border border-slate-600 rounded-lg py-1.5",
                  "text-white font-bold text-base outline-none",
                  "focus:border-blue-500 focus:ring-1 focus:ring-blue-500/30"
                )}
              />
              <button
                onClick={() => onSubmit(match.id)}
                disabled={!canPredict || !inputValid || isSubmitting}
                className={clsx(
                  "ml-auto flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition",
                  isEditing ? "bg-green-600 hover:bg-green-500" : "bg-blue-600 hover:bg-blue-500",
                  "text-white disabled:opacity-40 disabled:cursor-not-allowed"
                )}
              >
                <Send className="w-3.5 h-3.5" />
                {isSubmitting ? "..." : isEditing ? "Guardar" : "Predecir"}
              </button>
            </div>
            {needsPenaltyPick && (
              <div className="flex flex-col gap-1.5">
                <p className="text-[11px] text-slate-400 text-center">¿Quién gana en penales?</p>
                <div className="flex gap-1.5">
                  {(["home", "away"] as const).map((side) => {
                    const teamName = side === "home" ? match.homeTeam : match.awayTeam;
                    const selected = predictionInput?.penaltyPick === side;
                    return (
                      <button
                        key={side}
                        onClick={() => onPenaltyPick(match.id, side)}
                        className={clsx(
                          "flex-1 py-1.5 rounded-lg text-xs font-semibold transition border",
                          selected
                            ? "bg-purple-600/30 border-purple-500/60 text-purple-300"
                            : "bg-slate-700/60 border-slate-600 text-slate-400 hover:text-white hover:border-slate-500"
                        )}
                      >
                        {teamName}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

// ── StatCard ──────────────────────────────────────────────────────────────────

function StatCard({ icon, label, value, color }: { icon: React.ReactNode; label: string; value: string; color: string }) {
  return (
    <div className={`bg-gradient-to-br ${color} p-0.5 rounded-xl`}>
      <div className="bg-slate-800/85 rounded-xl p-3 sm:p-4">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-slate-400 text-xs">{label}</p>
            <p className="text-xl sm:text-2xl font-bold text-white mt-1">{value}</p>
          </div>
          <div className="text-slate-500">{icon}</div>
        </div>
      </div>
    </div>
  );
}
