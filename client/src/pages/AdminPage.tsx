import { useState } from "react";
import { Link } from "react-router-dom";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, useAuthStore } from "../store/authStore";
import { teamFlagCode } from "../utils/teamFlags";
import { formatMatchDay, formatDateTime } from "../utils/dateUtils";
import {
  ArrowLeft, RefreshCw, CheckCircle2, Edit2, X, Check,
  Users, Trophy, Target, BarChart3, Wifi, WifiOff,
  Trash2, Search, RotateCcw, Shield, ShieldOff, ChevronRight,
  TrendingUp,
} from "lucide-react";
import clsx from "clsx";

// ── Tipos ─────────────────────────────────────────────────────────────────────

interface AdminStatus {
  apiConfigured: boolean;
  stats: {
    totalMatches: number;
    playedMatches: number;
    pendingMatches: number;
    totalUsers: number;
    totalPredictions: number;
  };
}

interface AdminMatch {
  id: string;
  homeTeam: string;
  awayTeam: string;
  scheduledDate: string;
  phase: string;
  group: string | null;
  homeGoals: number | null;
  awayGoals: number | null;
  penaltyWinner: string | null;
  isPlayed: boolean;
  predictionCount: number;
}

interface SyncResult {
  status: "updated" | "unchanged" | "not_found";
  homeTeam: string;
  awayTeam: string;
  score?: string;
  reason?: string;
}

interface SyncResponse {
  syncedAt: string;
  updated: number;
  unchanged: number;
  notFound: number;
  totalFinished: number;
  results: SyncResult[];
}

interface AdminUser {
  id: string;
  username: string;
  email: string | null;
  isAdmin: boolean;
  createdAt: string;
  totalPoints: number;
  matchesPredicted: number;
  accuracy: string;
}

interface UserPrediction {
  homeTeam: string;
  awayTeam: string;
  scheduledDate: string;
  homeGoals: number | null;
  awayGoals: number | null;
  predictedHome: number;
  predictedAway: number;
  pointsEarned: number;
}

interface AdminUserStats {
  user: { id: string; username: string; email: string | null; isAdmin: boolean };
  summary: {
    totalPoints: number;
    exactas: number;
    ganador: number;
    parcial: number;
    mal: number;
    sinPredecir: number;
    totalPredicted: number;
  };
  recentPredictions: UserPrediction[];
}

// ── Componente principal ──────────────────────────────────────────────────────

export default function AdminPage() {
  const queryClient = useQueryClient();
  const { user: me } = useAuthStore();

  // Partidos state
  const [activeTab, setActiveTab] = useState<"matches" | "users">("matches");
  const [phaseFilter, setPhaseFilter] = useState("groups");
  const [groupFilter, setGroupFilter] = useState<string | null>(null);
  const [matchSearch, setMatchSearch] = useState("");
  const [syncLog, setSyncLog] = useState<SyncResponse | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editValues, setEditValues] = useState({ home: "", away: "", penaltyWinner: "" as "" | "home" | "away" });
  const [editingTeamsId, setEditingTeamsId] = useState<string | null>(null);
  const [teamEditValues, setTeamEditValues] = useState({ home: "", away: "" });

  // Usuarios state
  const [selectedUserId, setSelectedUserId] = useState<string | null>(null);
  const [recalcSuccess, setRecalcSuccess] = useState<{ recalculated: number; usersUpdated: number } | null>(null);

  // ── Queries ──────────────────────────────────────────────────────────────

  const { data: status, error: statusError } = useQuery<AdminStatus>({
    queryKey: ["admin-status"],
    queryFn: async () => (await api.get("/admin/status")).data,
    retry: false,
  });

  const { data: matchesData, isLoading: matchesLoading } = useQuery({
    queryKey: ["admin-matches", phaseFilter, groupFilter],
    queryFn: async () => {
      const params: Record<string, string> = { phase: phaseFilter };
      if (groupFilter) params.group = groupFilter;
      return (await api.get("/admin/matches", { params })).data;
    },
    enabled: activeTab === "matches",
  });

  const { data: usersData, isLoading: usersLoading } = useQuery<{ users: AdminUser[] }>({
    queryKey: ["admin-users"],
    queryFn: async () => (await api.get("/admin/users")).data,
    enabled: activeTab === "users",
  });

  const { data: userStatsData, isLoading: userStatsLoading } = useQuery<AdminUserStats>({
    queryKey: ["admin-user-stats", selectedUserId],
    queryFn: async () => (await api.get(`/admin/users/${selectedUserId}/stats`)).data,
    enabled: !!selectedUserId,
  });

  // ── Mutations ────────────────────────────────────────────────────────────

  const syncMutation = useMutation({
    mutationFn: async () => (await api.post("/admin/sync")).data as SyncResponse,
    onSuccess: (data) => {
      setSyncLog(data);
      queryClient.invalidateQueries({ queryKey: ["admin-matches"] });
      queryClient.invalidateQueries({ queryKey: ["admin-status"] });
    },
  });

  const resultMutation = useMutation({
    mutationFn: async ({ id, homeGoals, awayGoals, penaltyWinner }: { id: string; homeGoals: number; awayGoals: number; penaltyWinner?: "home" | "away" | null }) =>
      (await api.patch(`/admin/matches/${id}`, { homeGoals, awayGoals, penaltyWinner: penaltyWinner ?? null })).data,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-matches"] });
      queryClient.invalidateQueries({ queryKey: ["admin-status"] });
      setEditingId(null);
    },
  });

  const deleteResultMutation = useMutation({
    mutationFn: async (id: string) => (await api.delete(`/admin/matches/${id}/result`)).data,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-matches"] });
      queryClient.invalidateQueries({ queryKey: ["admin-status"] });
    },
  });

  const teamsMutation = useMutation({
    mutationFn: async ({ id, homeTeam, awayTeam }: { id: string; homeTeam: string; awayTeam: string }) =>
      (await api.patch(`/admin/matches/${id}/teams`, { homeTeam, awayTeam })).data,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-matches"] });
      setEditingTeamsId(null);
    },
  });

  const recalculateMutation = useMutation({
    mutationFn: async () => (await api.post("/admin/recalculate-all")).data,
    onSuccess: (data) => {
      setRecalcSuccess(data);
      queryClient.invalidateQueries({ queryKey: ["admin-status"] });
      queryClient.invalidateQueries({ queryKey: ["admin-users"] });
      queryClient.invalidateQueries({ queryKey: ["admin-user-stats"] });
    },
  });

  const toggleAdminMutation = useMutation({
    mutationFn: async ({ id, isAdmin }: { id: string; isAdmin: boolean }) =>
      (await api.patch(`/admin/users/${id}/role`, { isAdmin })).data,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-users"] });
    },
  });

  // ── Handlers ─────────────────────────────────────────────────────────────

  const startEdit = (match: AdminMatch) => {
    setEditingTeamsId(null);
    setEditingId(match.id);
    setEditValues({
      home: match.homeGoals !== null ? String(match.homeGoals) : "",
      away: match.awayGoals !== null ? String(match.awayGoals) : "",
      penaltyWinner: (match.penaltyWinner as "" | "home" | "away") ?? "",
    });
  };

  const confirmEdit = (id: string) => {
    const h = parseInt(editValues.home);
    const a = parseInt(editValues.away);
    if (isNaN(h) || isNaN(a) || h < 0 || a < 0) return;
    const pw = h === a && editValues.penaltyWinner ? editValues.penaltyWinner : null;
    resultMutation.mutate({ id, homeGoals: h, awayGoals: a, penaltyWinner: pw });
  };

  const startEditTeams = (match: AdminMatch) => {
    setEditingId(null);
    setEditingTeamsId(match.id);
    setTeamEditValues({ home: match.homeTeam, away: match.awayTeam });
  };

  const confirmEditTeams = (id: string) => {
    if (!teamEditValues.home.trim() || !teamEditValues.away.trim()) return;
    teamsMutation.mutate({ id, homeTeam: teamEditValues.home.trim(), awayTeam: teamEditValues.away.trim() });
  };

  const handleDeleteResult = (match: AdminMatch) => {
    if (!window.confirm(`¿Borrar el resultado de ${match.homeTeam} vs ${match.awayTeam}? Esto revertirá los puntos calculados.`)) return;
    deleteResultMutation.mutate(match.id);
  };

  const handleRecalculate = () => {
    if (!window.confirm("¿Recalcular todos los scores desde cero? Esto puede tardar unos segundos.")) return;
    setRecalcSuccess(null);
    recalculateMutation.mutate();
  };

  // ── Datos filtrados ───────────────────────────────────────────────────────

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
  const allMatches: AdminMatch[] = matchesData?.matches ?? [];
  const matches = matchSearch.trim()
    ? allMatches.filter(
        (m) =>
          m.homeTeam.toLowerCase().includes(matchSearch.toLowerCase()) ||
          m.awayTeam.toLowerCase().includes(matchSearch.toLowerCase())
      )
    : allMatches;
  const users: AdminUser[] = usersData?.users ?? [];

  // ── Render ────────────────────────────────────────────────────────────────

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
      {/* Header */}
      <header className="bg-slate-800/50 backdrop-blur-md border-b border-slate-700 sticky top-0 z-40">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex items-center gap-4">
          <Link to="/dashboard" className="flex items-center gap-2 text-slate-400 hover:text-white transition text-sm font-medium">
            <ArrowLeft className="w-4 h-4" />
            Dashboard
          </Link>
          <div className="w-px h-5 bg-slate-700" />
          <div className="flex items-center gap-2">
            <span className="text-xl">⚙️</span>
            <h1 className="text-lg font-bold text-white">Panel Admin</h1>
            <span className="text-xs font-bold bg-red-600/30 text-red-300 border border-red-600/40 px-2 py-0.5 rounded">ADMIN</span>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">

        {/* ── Error de acceso ───────────────────────────────────────────── */}
        {statusError && (
          <div className="bg-red-500/10 border border-red-500/40 rounded-xl p-5 text-sm">
            <p className="font-semibold text-red-300 mb-1">
              {(statusError as any)?.response?.status === 403
                ? "Acceso denegado: tu cuenta no tiene permisos de administrador."
                : (statusError as any)?.response?.status === 401
                ? "Sesión expirada. Cerrá sesión y volvé a ingresar."
                : "Error al cargar el panel admin."}
            </p>
            <p className="text-red-400/70">
              {(statusError as any)?.response?.data?.error ?? String(statusError)}
            </p>
          </div>
        )}

        {/* ── Stats ─────────────────────────────────────────────────────── */}
        {status && (
          <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
            <MiniStat icon={<BarChart3 className="w-4 h-4" />} label="Total partidos" value={status.stats.totalMatches} />
            <MiniStat icon={<CheckCircle2 className="w-4 h-4" />} label="Jugados" value={status.stats.playedMatches} color="text-green-400" />
            <MiniStat icon={<Target className="w-4 h-4" />} label="Pendientes" value={status.stats.pendingMatches} color="text-blue-400" />
            <MiniStat icon={<Users className="w-4 h-4" />} label="Usuarios" value={status.stats.totalUsers} />
            <MiniStat icon={<Trophy className="w-4 h-4" />} label="Predicciones" value={status.stats.totalPredictions} />
          </div>
        )}

        {/* ── Tabs ──────────────────────────────────────────────────────── */}
        <div className="flex gap-1 bg-slate-800/50 border border-slate-700 rounded-xl p-1 w-fit">
          {([["matches", "Partidos"], ["users", "Usuarios"]] as const).map(([id, label]) => (
            <button
              key={id}
              onClick={() => setActiveTab(id)}
              className={clsx(
                "px-5 py-2 rounded-lg text-sm font-semibold transition",
                activeTab === id
                  ? "bg-blue-600 text-white shadow"
                  : "text-slate-400 hover:text-white"
              )}
            >
              {label}
            </button>
          ))}
        </div>

        {/* ══ TAB: PARTIDOS ══════════════════════════════════════════════ */}
        {activeTab === "matches" && (
          <>
            {/* Sync + Recalcular */}
            <div className="bg-slate-800/50 border border-slate-700 rounded-xl p-6 space-y-5">
              {/* Sync */}
              <div>
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <h2 className="text-base font-bold text-white mb-1">Sincronizar desde API-Football</h2>
                    <p className="text-slate-400 text-sm">Trae los resultados oficiales y recalcula puntos automáticamente.</p>
                  </div>
                  <div className="flex items-center gap-1.5 ml-4 flex-shrink-0">
                    {status?.apiConfigured ? (
                      <><Wifi className="w-4 h-4 text-green-400" /><span className="text-xs text-green-400 font-medium">API conectada</span></>
                    ) : (
                      <><WifiOff className="w-4 h-4 text-red-400" /><span className="text-xs text-red-400 font-medium">Sin API key</span></>
                    )}
                  </div>
                </div>

                {!status?.apiConfigured && (
                  <div className="bg-yellow-500/10 border border-yellow-500/30 rounded-lg p-4 mb-3 text-sm text-yellow-300">
                    <p className="font-semibold mb-1">Configurar API-Football:</p>
                    <ol className="list-decimal list-inside space-y-1 text-yellow-300/80">
                      <li>Registrate en <span className="font-mono">api-sports.io</span> (gratis)</li>
                      <li>Copiá tu API Key del dashboard</li>
                      <li>Pegala en <span className="font-mono">server/.env</span> → <span className="font-mono">APISPORTS_KEY="tu-key"</span></li>
                      <li>Reiniciá el servidor</li>
                    </ol>
                  </div>
                )}

                <div className="flex flex-wrap gap-3 items-center">
                  <button
                    onClick={() => syncMutation.mutate()}
                    disabled={!status?.apiConfigured || syncMutation.isPending}
                    className={clsx(
                      "flex items-center gap-2 px-5 py-2.5 rounded-lg font-semibold text-sm transition",
                      "bg-blue-600 hover:bg-blue-500 text-white disabled:opacity-40 disabled:cursor-not-allowed"
                    )}
                  >
                    <RefreshCw className={clsx("w-4 h-4", syncMutation.isPending && "animate-spin")} />
                    {syncMutation.isPending ? "Sincronizando..." : "Sincronizar resultados"}
                  </button>

                  <button
                    onClick={handleRecalculate}
                    disabled={recalculateMutation.isPending}
                    className={clsx(
                      "flex items-center gap-2 px-5 py-2.5 rounded-lg font-semibold text-sm transition",
                      "bg-amber-600/20 hover:bg-amber-600/30 border border-amber-600/40 text-amber-300",
                      "disabled:opacity-40 disabled:cursor-not-allowed"
                    )}
                  >
                    <RotateCcw className={clsx("w-4 h-4", recalculateMutation.isPending && "animate-spin")} />
                    {recalculateMutation.isPending ? "Recalculando..." : "Recalcular todos los scores"}
                  </button>
                </div>

                {syncMutation.isError && (
                  <div className="mt-3 p-3 bg-red-500/10 border border-red-500/30 rounded-lg text-sm text-red-300">
                    {(syncMutation.error as any)?.response?.data?.error ?? "Error al sincronizar"}
                  </div>
                )}
                {recalculateMutation.isError && (
                  <div className="mt-3 p-3 bg-red-500/10 border border-red-500/30 rounded-lg text-sm text-red-300">
                    {(recalculateMutation.error as any)?.response?.data?.error ?? "Error al recalcular"}
                  </div>
                )}
                {recalcSuccess && (
                  <div className="mt-3 p-3 bg-green-500/10 border border-green-500/20 rounded-lg text-sm text-green-300">
                    ✓ Recalculados {recalcSuccess.recalculated} partidos · {recalcSuccess.usersUpdated} usuarios actualizados
                  </div>
                )}
              </div>

              {/* Audit log sync */}
              {syncLog && (
                <div className="border-t border-slate-700 pt-5">
                  <div className="flex items-center gap-3 mb-3">
                    <p className="text-sm font-semibold text-white">
                      Resultado · {formatDateTime(new Date(syncLog.syncedAt))}
                    </p>
                    <div className="flex gap-2 text-xs">
                      <span className="bg-green-500/20 text-green-400 px-2 py-0.5 rounded font-medium">{syncLog.updated} actualizados</span>
                      <span className="bg-slate-700 text-slate-400 px-2 py-0.5 rounded font-medium">{syncLog.unchanged} sin cambios</span>
                      {syncLog.notFound > 0 && (
                        <span className="bg-yellow-500/20 text-yellow-400 px-2 py-0.5 rounded font-medium">{syncLog.notFound} no encontrados</span>
                      )}
                    </div>
                  </div>
                  <div className="max-h-56 overflow-y-auto space-y-1.5 pr-1">
                    {syncLog.results.map((r, i) => (
                      <div key={i} className={clsx(
                        "flex items-center justify-between px-3 py-2 rounded-lg text-sm",
                        r.status === "updated" && "bg-green-500/10 border border-green-500/20",
                        r.status === "unchanged" && "bg-slate-700/40",
                        r.status === "not_found" && "bg-yellow-500/10 border border-yellow-500/20",
                      )}>
                        <span className={clsx(
                          "font-medium",
                          r.status === "updated" ? "text-green-300" :
                          r.status === "not_found" ? "text-yellow-300" : "text-slate-400"
                        )}>
                          <span className={`fi fi-${teamFlagCode(r.homeTeam)}`} /> {r.homeTeam} vs{" "}
                          <span className={`fi fi-${teamFlagCode(r.awayTeam)}`} /> {r.awayTeam}
                        </span>
                        <span className="text-xs text-slate-400">
                          {r.status === "updated" && `✓ ${r.score}`}
                          {r.status === "unchanged" && `= ${r.score}`}
                          {r.status === "not_found" && "⚠ no encontrado"}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Gestión de partidos */}
            <div>
              <h2 className="text-base font-bold text-white mb-1">Resultados manuales</h2>
              <p className="text-slate-400 text-sm mb-4">
                Usá esto solo como respaldo si la sincronización automática no encuentra el partido.
              </p>

              {/* Búsqueda */}
              <div className="relative mb-3">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                <input
                  value={matchSearch}
                  onChange={(e) => setMatchSearch(e.target.value)}
                  placeholder="Buscar equipo…"
                  className="w-full sm:w-72 pl-9 pr-4 py-2 bg-slate-800 border border-slate-700 rounded-lg text-sm text-white placeholder-slate-500 outline-none focus:border-blue-500 transition"
                />
                {matchSearch && (
                  <button onClick={() => setMatchSearch("")} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-white">
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              {/* Filtros por fase (solo si no hay búsqueda) */}
              {!matchSearch && (
                <>
                  <div className="flex gap-2 flex-wrap mb-3">
                    {phases.map((p) => (
                      <button key={p.id} onClick={() => { setPhaseFilter(p.id); setGroupFilter(null); }}
                        className={clsx("px-3 py-1.5 rounded-lg text-sm font-medium transition",
                          phaseFilter === p.id ? "bg-blue-500 text-white" : "bg-slate-700/50 text-slate-300 hover:bg-slate-700"
                        )}>
                        {p.label}
                      </button>
                    ))}
                  </div>
                  {phaseFilter === "groups" && (
                    <div className="flex gap-1.5 flex-wrap mb-4">
                      <button onClick={() => setGroupFilter(null)}
                        className={clsx("px-2.5 py-1 rounded text-xs font-semibold transition",
                          groupFilter === null ? "bg-slate-500 text-white" : "bg-slate-700/40 text-slate-400 hover:bg-slate-700"
                        )}>Todos</button>
                      {groups.map((g) => (
                        <button key={g} onClick={() => setGroupFilter(g)}
                          className={clsx("px-2.5 py-1 rounded text-xs font-semibold transition",
                            groupFilter === g ? "bg-blue-600 text-white" : "bg-slate-700/40 text-slate-400 hover:bg-slate-700"
                          )}>
                          {g}
                        </button>
                      ))}
                    </div>
                  )}
                </>
              )}

              {/* Tabla de partidos */}
              {matchesLoading ? (
                <div className="space-y-2">
                  {[1,2,3,4].map(i => <div key={i} className="h-14 bg-slate-700/40 rounded-lg animate-pulse" />)}
                </div>
              ) : (
                <div className="bg-slate-800/50 border border-slate-700 rounded-xl overflow-hidden">
                  <div className="grid grid-cols-[1fr_auto] sm:grid-cols-[1fr_auto_auto_auto] gap-0 text-xs font-semibold text-slate-500 uppercase tracking-wide px-4 py-2.5 border-b border-slate-700">
                    <span>Partido</span>
                    <span className="hidden sm:block text-center w-24">Fecha</span>
                    <span className="text-center w-28">Resultado</span>
                    <span className="hidden sm:block text-center w-20">Preds</span>
                  </div>
                  <div className="divide-y divide-slate-700/60">
                    {matches.map((match) => (
                      <MatchRow
                        key={match.id}
                        match={match}
                        isEditing={editingId === match.id}
                        editValues={editValues}
                        onEditValues={setEditValues}
                        onStartEdit={() => startEdit(match)}
                        onConfirmEdit={() => confirmEdit(match.id)}
                        onCancelEdit={() => setEditingId(null)}
                        isSaving={resultMutation.isPending && resultMutation.variables?.id === match.id}
                        isEditingTeams={editingTeamsId === match.id}
                        teamEditValues={teamEditValues}
                        onTeamEditValues={setTeamEditValues}
                        onStartEditTeams={() => startEditTeams(match)}
                        onConfirmTeams={() => confirmEditTeams(match.id)}
                        onCancelTeams={() => setEditingTeamsId(null)}
                        isSavingTeams={teamsMutation.isPending && teamsMutation.variables?.id === match.id}
                        onDeleteResult={() => handleDeleteResult(match)}
                        isDeletingResult={deleteResultMutation.isPending && deleteResultMutation.variables === match.id}
                      />
                    ))}
                    {matches.length === 0 && (
                      <div className="text-center py-8 text-slate-500 text-sm">
                        {matchSearch ? `Sin resultados para "${matchSearch}"` : "No hay partidos en esta fase"}
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          </>
        )}

        {/* ══ TAB: USUARIOS ══════════════════════════════════════════════ */}
        {activeTab === "users" && (
          <div>
            <div className="flex items-center justify-between mb-4">
              <div>
                <h2 className="text-base font-bold text-white">Usuarios registrados</h2>
                <p className="text-sm text-slate-400">
                  {users.length} usuario{users.length !== 1 ? "s" : ""} · Hacé click en una fila para ver sus estadísticas
                </p>
              </div>
            </div>

            {usersLoading ? (
              <div className="space-y-2">
                {[1,2,3,4,5].map(i => <div key={i} className="h-14 bg-slate-700/40 rounded-lg animate-pulse" />)}
              </div>
            ) : (
              <div className="bg-slate-800/50 border border-slate-700 rounded-xl overflow-hidden">
                <div className="grid grid-cols-[1fr_auto_auto_auto_auto] gap-0 text-xs font-semibold text-slate-500 uppercase tracking-wide px-4 py-2.5 border-b border-slate-700">
                  <span>Usuario</span>
                  <span className="text-center w-16">Pts</span>
                  <span className="hidden sm:block text-center w-20">Preds</span>
                  <span className="hidden sm:block text-center w-16">Precisión</span>
                  <span className="text-center w-16">Rol</span>
                </div>
                <div className="divide-y divide-slate-700/60">
                  {users.map((u) => (
                    <UserRow
                      key={u.id}
                      user={u}
                      isMe={u.id === me?.id}
                      isSelected={selectedUserId === u.id}
                      onSelect={() => setSelectedUserId(selectedUserId === u.id ? null : u.id)}
                      onToggleAdmin={() =>
                        toggleAdminMutation.mutate({ id: u.id, isAdmin: !u.isAdmin })
                      }
                      isTogglingAdmin={toggleAdminMutation.isPending && (toggleAdminMutation.variables as any)?.id === u.id}
                    />
                  ))}
                  {users.length === 0 && (
                    <div className="text-center py-8 text-slate-500 text-sm">No hay usuarios registrados</div>
                  )}
                </div>
              </div>
            )}
          </div>
        )}
      </main>

      {/* ── Modal de estadísticas de usuario ──────────────────────────── */}
      {selectedUserId && (
        <UserStatsModal
          data={userStatsData}
          isLoading={userStatsLoading}
          onClose={() => setSelectedUserId(null)}
        />
      )}
    </div>
  );
}

// ── MatchRow ──────────────────────────────────────────────────────────────────

interface MatchRowProps {
  match: AdminMatch;
  isEditing: boolean;
  editValues: { home: string; away: string; penaltyWinner: "" | "home" | "away" };
  onEditValues: (v: { home: string; away: string; penaltyWinner: "" | "home" | "away" }) => void;
  onStartEdit: () => void;
  onConfirmEdit: () => void;
  onCancelEdit: () => void;
  isSaving: boolean;
  isEditingTeams: boolean;
  teamEditValues: { home: string; away: string };
  onTeamEditValues: (v: { home: string; away: string }) => void;
  onStartEditTeams: () => void;
  onConfirmTeams: () => void;
  onCancelTeams: () => void;
  isSavingTeams: boolean;
  onDeleteResult: () => void;
  isDeletingResult: boolean;
}

function MatchRow({
  match, isEditing, editValues, onEditValues, onStartEdit, onConfirmEdit, onCancelEdit, isSaving,
  isEditingTeams, teamEditValues, onTeamEditValues, onStartEditTeams, onConfirmTeams, onCancelTeams, isSavingTeams,
  onDeleteResult, isDeletingResult,
}: MatchRowProps) {
  const isKnockout = !match.group;
  return (
    <div className="grid grid-cols-[1fr_auto] sm:grid-cols-[1fr_auto_auto_auto] gap-0 items-center px-4 py-3 hover:bg-slate-700/20 transition">
      {/* Partido */}
      <div className="flex items-center gap-2 min-w-0">
        {match.group && (
          <span className="text-[10px] font-bold bg-blue-600/20 text-blue-400 px-1.5 py-0.5 rounded flex-shrink-0">
            {match.group}
          </span>
        )}
        {isEditingTeams ? (
          <div className="flex items-center gap-1.5 flex-1 min-w-0">
            <input
              value={teamEditValues.home}
              onChange={(e) => onTeamEditValues({ ...teamEditValues, home: e.target.value })}
              className="w-32 bg-slate-700 border border-slate-500 rounded text-white text-xs px-2 py-1 outline-none focus:border-blue-500"
              placeholder="Local"
            />
            <span className="text-slate-500 text-xs">vs</span>
            <input
              value={teamEditValues.away}
              onChange={(e) => onTeamEditValues({ ...teamEditValues, away: e.target.value })}
              className="w-32 bg-slate-700 border border-slate-500 rounded text-white text-xs px-2 py-1 outline-none focus:border-blue-500"
              placeholder="Visitante"
            />
            <button onClick={onConfirmTeams} disabled={isSavingTeams}
              className="p-1 rounded text-green-400 hover:bg-green-500/20 transition">
              <Check className="w-3.5 h-3.5" />
            </button>
            <button onClick={onCancelTeams}
              className="p-1 rounded text-slate-500 hover:bg-slate-700 transition">
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        ) : (
          <div className="flex items-center gap-2 min-w-0">
            <span className="text-sm text-white font-medium truncate">
              <span className={`fi fi-${teamFlagCode(match.homeTeam)}`} /> {match.homeTeam}{" "}
              <span className="text-slate-500">vs</span>{" "}
              <span className={`fi fi-${teamFlagCode(match.awayTeam)}`} /> {match.awayTeam}
            </span>
            {isKnockout && (
              <button onClick={onStartEditTeams}
                className="flex-shrink-0 text-[10px] text-slate-500 hover:text-amber-400 hover:bg-amber-500/10 transition px-1.5 py-0.5 rounded border border-slate-700 hover:border-amber-500/30">
                Equipos
              </button>
            )}
          </div>
        )}
      </div>

      {/* Fecha */}
      <div className="hidden sm:block w-24 text-center text-xs text-slate-500">
        {formatMatchDay(new Date(match.scheduledDate))}
      </div>

      {/* Resultado / editor */}
      <div className="w-28 flex flex-col items-center gap-1">
        {isEditing ? (
          <>
            <div className="flex items-center gap-1">
              <input
                type="number" min="0" max="30"
                value={editValues.home}
                onChange={(e) => onEditValues({ ...editValues, home: e.target.value })}
                className="w-9 text-center bg-slate-700 border border-slate-500 rounded text-white text-sm py-0.5 outline-none focus:border-blue-500"
              />
              <span className="text-slate-500 text-xs">-</span>
              <input
                type="number" min="0" max="30"
                value={editValues.away}
                onChange={(e) => onEditValues({ ...editValues, away: e.target.value })}
                className="w-9 text-center bg-slate-700 border border-slate-500 rounded text-white text-sm py-0.5 outline-none focus:border-blue-500"
              />
              <button onClick={onConfirmEdit} disabled={isSaving}
                className="p-1 rounded text-green-400 hover:bg-green-500/20 transition">
                <Check className="w-3.5 h-3.5" />
              </button>
              <button onClick={onCancelEdit}
                className="p-1 rounded text-slate-500 hover:bg-slate-700 transition">
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
            {isKnockout && editValues.home !== "" && editValues.away !== "" && parseInt(editValues.home) === parseInt(editValues.away) && (
              <div className="flex gap-1 mt-0.5">
                <span className="text-[10px] text-slate-500 self-center">pen:</span>
                {(["home", "away"] as const).map((side) => (
                  <button
                    key={side}
                    onClick={() => onEditValues({ ...editValues, penaltyWinner: editValues.penaltyWinner === side ? "" : side })}
                    className={clsx(
                      "text-[10px] px-1.5 py-0.5 rounded border transition",
                      editValues.penaltyWinner === side
                        ? "bg-purple-600/30 border-purple-500/50 text-purple-300"
                        : "bg-slate-700 border-slate-600 text-slate-400 hover:text-white"
                    )}
                  >
                    {side === "home" ? "L" : "V"}
                  </button>
                ))}
              </div>
            )}
          </>
        ) : match.isPlayed ? (
          <div className="flex items-center gap-1.5">
            <div className="flex flex-col items-center">
              <span className="text-sm font-bold text-green-400">
                {match.homeGoals} - {match.awayGoals}
              </span>
              {match.penaltyWinner && (
                <span className="text-[10px] text-purple-400">pen. {match.penaltyWinner === "home" ? "L" : "V"}</span>
              )}
            </div>
            <button onClick={onStartEdit}
              className="p-1 rounded text-slate-500 hover:text-slate-300 hover:bg-slate-700 transition">
              <Edit2 className="w-3 h-3" />
            </button>
            <button
              onClick={onDeleteResult}
              disabled={isDeletingResult}
              className="p-1 rounded text-slate-600 hover:text-red-400 hover:bg-red-500/10 transition"
              title="Borrar resultado"
            >
              <Trash2 className="w-3 h-3" />
            </button>
          </div>
        ) : (
          <button onClick={onStartEdit}
            className="flex items-center gap-1 text-xs text-slate-500 hover:text-blue-400 transition px-2 py-1 rounded hover:bg-slate-700">
            <Edit2 className="w-3 h-3" />
            Cargar
          </button>
        )}
      </div>

      {/* Predicciones */}
      <div className="hidden sm:block w-20 text-center">
        <span className={clsx(
          "text-xs font-semibold px-2 py-0.5 rounded",
          match.predictionCount > 0 ? "bg-blue-500/20 text-blue-300" : "text-slate-600"
        )}>
          {match.predictionCount}
        </span>
      </div>
    </div>
  );
}

// ── UserRow ───────────────────────────────────────────────────────────────────

function UserRow({
  user, isMe, isSelected, onSelect, onToggleAdmin, isTogglingAdmin,
}: {
  user: AdminUser;
  isMe: boolean;
  isSelected: boolean;
  onSelect: () => void;
  onToggleAdmin: () => void;
  isTogglingAdmin: boolean;
}) {
  return (
    <div
      className={clsx(
        "grid grid-cols-[1fr_auto_auto_auto_auto] gap-0 items-center px-4 py-3 cursor-pointer transition",
        isSelected ? "bg-blue-600/10" : "hover:bg-slate-700/20"
      )}
      onClick={onSelect}
    >
      {/* Usuario */}
      <div className="flex items-center gap-3 min-w-0">
        <div className="w-8 h-8 rounded-full bg-slate-700 flex items-center justify-center flex-shrink-0 text-sm font-bold text-slate-300">
          {user.username.charAt(0).toUpperCase()}
        </div>
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <p className="text-sm font-semibold text-white truncate">{user.username}</p>
            {isMe && <span className="text-[10px] bg-blue-600/30 text-blue-300 px-1.5 py-0.5 rounded font-semibold">vos</span>}
            {user.isAdmin && <span className="text-[10px] bg-red-600/30 text-red-300 px-1.5 py-0.5 rounded font-semibold">admin</span>}
          </div>
          <p className="text-[11px] text-slate-500 truncate">{user.email ?? "—"}</p>
        </div>
        <ChevronRight className={clsx("w-4 h-4 flex-shrink-0 text-slate-600 transition-transform ml-1", isSelected && "rotate-90")} />
      </div>

      {/* Puntos */}
      <div className="w-16 text-center">
        <span className="text-sm font-bold text-white">{user.totalPoints}</span>
      </div>

      {/* Predicciones */}
      <div className="hidden sm:block w-20 text-center text-xs text-slate-400">
        {user.matchesPredicted}
      </div>

      {/* Precisión */}
      <div className="hidden sm:block w-16 text-center text-xs text-slate-400">
        {user.accuracy}%
      </div>

      {/* Toggle admin */}
      <div className="w-16 flex justify-center" onClick={(e) => e.stopPropagation()}>
        <button
          onClick={onToggleAdmin}
          disabled={isMe || isTogglingAdmin}
          title={user.isAdmin ? "Quitar admin" : "Hacer admin"}
          className={clsx(
            "p-1.5 rounded-lg transition",
            isMe ? "opacity-30 cursor-not-allowed text-slate-600" :
            user.isAdmin
              ? "text-red-400 hover:bg-red-500/10"
              : "text-slate-500 hover:text-green-400 hover:bg-green-500/10"
          )}
        >
          {user.isAdmin ? <ShieldOff className="w-4 h-4" /> : <Shield className="w-4 h-4" />}
        </button>
      </div>
    </div>
  );
}

// ── UserStatsModal ────────────────────────────────────────────────────────────

function UserStatsModal({
  data, isLoading, onClose,
}: {
  data: AdminUserStats | undefined;
  isLoading: boolean;
  onClose: () => void;
}) {
  const s = data?.summary;
  const totalPlayed = s ? s.exactas + s.ganador + s.parcial + s.mal : 0;

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
      <div className="relative bg-slate-900 border border-slate-700 rounded-t-2xl sm:rounded-2xl w-full sm:max-w-lg max-h-[85vh] overflow-y-auto shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-800 sticky top-0 bg-slate-900">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-full bg-slate-700 flex items-center justify-center text-base font-bold text-slate-300">
              {data?.user.username.charAt(0).toUpperCase() ?? "?"}
            </div>
            <div>
              <p className="text-sm font-bold text-white">{data?.user.username ?? "…"}</p>
              <p className="text-xs text-slate-500">{data?.user.email ?? ""}</p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 rounded-lg text-slate-500 hover:text-white hover:bg-slate-800 transition">
            <X className="w-5 h-5" />
          </button>
        </div>

        {isLoading ? (
          <div className="p-6 space-y-3">
            {[1,2,3].map(i => <div key={i} className="h-12 bg-slate-800 rounded-xl animate-pulse" />)}
          </div>
        ) : s ? (
          <div className="p-5 space-y-5">
            {/* Pills */}
            <div className="grid grid-cols-2 gap-3">
              <div className="bg-green-500/10 border border-green-500/20 rounded-xl p-3 text-center">
                <p className="text-2xl font-black text-white">{s.exactas}</p>
                <p className="text-xs text-green-400 mt-0.5">Exactas 🎯</p>
              </div>
              <div className="bg-blue-500/10 border border-blue-500/20 rounded-xl p-3 text-center">
                <p className="text-2xl font-black text-white">{s.ganador}</p>
                <p className="text-xs text-blue-400 mt-0.5">Ganador ✅</p>
              </div>
              <div className="bg-red-500/10 border border-red-500/20 rounded-xl p-3 text-center">
                <p className="text-2xl font-black text-white">{s.mal}</p>
                <p className="text-xs text-red-400 mt-0.5">Errores ❌</p>
              </div>
              <div className="bg-slate-700/40 border border-slate-600/40 rounded-xl p-3 text-center">
                <p className="text-2xl font-black text-white">{s.sinPredecir}</p>
                <p className="text-xs text-slate-400 mt-0.5">Sin predecir</p>
              </div>
            </div>

            {/* Resumen */}
            <div className="bg-slate-800/50 border border-slate-700 rounded-xl p-4 space-y-3">
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-2 text-slate-400 text-sm">
                  <Trophy className="w-4 h-4 text-yellow-400" /> Puntos totales
                </span>
                <span className="text-xl font-black text-white">{s.totalPoints}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-2 text-slate-400 text-sm">
                  <Target className="w-4 h-4 text-green-400" /> Predicciones
                </span>
                <span className="text-lg font-bold text-white">{s.totalPredicted}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-2 text-slate-400 text-sm">
                  <TrendingUp className="w-4 h-4 text-blue-400" /> Precisión
                </span>
                <span className="text-lg font-bold text-white">
                  {totalPlayed > 0
                    ? `${Math.round(((s.exactas + s.ganador) / totalPlayed) * 100)}%`
                    : "—"}
                </span>
              </div>
            </div>

            {/* Últimas predicciones */}
            {data.recentPredictions.length > 0 && (
              <div>
                <p className="text-xs font-semibold text-slate-400 uppercase tracking-wide mb-2">Últimas predicciones (jugadas)</p>
                <div className="space-y-1.5">
                  {data.recentPredictions.map((p, i) => {
                    const pts = p.pointsEarned;
                    const ptColor =
                      pts === 12 ? "text-green-400" :
                      pts >= 5   ? "text-blue-400" :
                      pts > 0    ? "text-amber-400" : "text-red-400";
                    return (
                      <div key={i} className="flex items-center justify-between bg-slate-800/60 rounded-lg px-3 py-2 text-xs">
                        <span className="text-slate-300 truncate">
                          <span className={`fi fi-${teamFlagCode(p.homeTeam)}`} /> {p.homeTeam}{" "}
                          <span className="text-slate-500">{p.homeGoals}-{p.awayGoals}</span>{" "}
                          {p.awayTeam} <span className={`fi fi-${teamFlagCode(p.awayTeam)}`} />
                        </span>
                        <div className="flex items-center gap-2 ml-3 flex-shrink-0">
                          <span className="text-slate-500">({p.predictedHome}-{p.predictedAway})</span>
                          <span className={clsx("font-bold", ptColor)}>+{pts}</span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {totalPlayed === 0 && (
              <p className="text-center text-slate-500 text-sm py-4">
                Aún no hay partidos jugados con predicciones de este usuario.
              </p>
            )}
          </div>
        ) : null}
      </div>
    </div>
  );
}

// ── MiniStat ──────────────────────────────────────────────────────────────────

function MiniStat({ icon, label, value, color = "text-white" }: { icon: React.ReactNode; label: string; value: number; color?: string }) {
  return (
    <div className="bg-slate-800/50 border border-slate-700 rounded-xl p-4">
      <div className="flex items-center gap-2 mb-1 text-slate-500">{icon}<span className="text-xs">{label}</span></div>
      <p className={clsx("text-2xl font-bold", color)}>{value}</p>
    </div>
  );
}
