import { useState } from "react";
import { Link } from "react-router-dom";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "../store/authStore";
import { teamFlagCode } from "../utils/teamFlags";
import {
  ArrowLeft, RefreshCw, CheckCircle2, Edit2, X, Check,
  Users, Trophy, Target, BarChart3, Wifi, WifiOff,
} from "lucide-react";
import { format } from "date-fns";
import { es } from "date-fns/locale";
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

// ── Componente principal ──────────────────────────────────────────────────────

export default function AdminPage() {
  const queryClient = useQueryClient();
  const [phaseFilter, setPhaseFilter] = useState("groups");
  const [groupFilter, setGroupFilter] = useState<string | null>(null);
  const [syncLog, setSyncLog] = useState<SyncResponse | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editValues, setEditValues] = useState({ home: "", away: "", penaltyWinner: "" as "" | "home" | "away" });
  const [editingTeamsId, setEditingTeamsId] = useState<string | null>(null);
  const [teamEditValues, setTeamEditValues] = useState({ home: "", away: "" });

  // Status
  const { data: status } = useQuery<AdminStatus>({
    queryKey: ["admin-status"],
    queryFn: async () => (await api.get("/admin/status")).data,
  });

  // Matches
  const { data: matchesData, isLoading: matchesLoading } = useQuery({
    queryKey: ["admin-matches", phaseFilter, groupFilter],
    queryFn: async () => {
      const params: Record<string, string> = { phase: phaseFilter };
      if (groupFilter) params.group = groupFilter;
      return (await api.get("/admin/matches", { params })).data;
    },
  });

  // Sync mutation
  const syncMutation = useMutation({
    mutationFn: async () => (await api.post("/admin/sync")).data as SyncResponse,
    onSuccess: (data) => {
      setSyncLog(data);
      queryClient.invalidateQueries({ queryKey: ["admin-matches"] });
      queryClient.invalidateQueries({ queryKey: ["admin-status"] });
    },
  });

  // Manual result mutation
  const resultMutation = useMutation({
    mutationFn: async ({ id, homeGoals, awayGoals, penaltyWinner }: { id: string; homeGoals: number; awayGoals: number; penaltyWinner?: "home" | "away" | null }) =>
      (await api.patch(`/admin/matches/${id}`, { homeGoals, awayGoals, penaltyWinner: penaltyWinner ?? null })).data,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-matches"] });
      queryClient.invalidateQueries({ queryKey: ["admin-status"] });
      setEditingId(null);
    },
  });

  // Teams mutation
  const teamsMutation = useMutation({
    mutationFn: async ({ id, homeTeam, awayTeam }: { id: string; homeTeam: string; awayTeam: string }) =>
      (await api.patch(`/admin/matches/${id}/teams`, { homeTeam, awayTeam })).data,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-matches"] });
      setEditingTeamsId(null);
    },
  });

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
  const matches: AdminMatch[] = matchesData?.matches ?? [];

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

      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">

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

        {/* ── Sync API-Football ──────────────────────────────────────────── */}
        <div className="bg-slate-800/50 border border-slate-700 rounded-xl p-6">
          <div className="flex items-start justify-between mb-4">
            <div>
              <h2 className="text-base font-bold text-white mb-1">Sincronizar desde API-Football</h2>
              <p className="text-slate-400 text-sm">
                Trae los resultados oficiales de partidos finalizados y recalcula puntos automáticamente.
              </p>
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
            <div className="bg-yellow-500/10 border border-yellow-500/30 rounded-lg p-4 mb-4 text-sm text-yellow-300">
              <p className="font-semibold mb-1">Configurar API-Football:</p>
              <ol className="list-decimal list-inside space-y-1 text-yellow-300/80">
                <li>Registrate en <span className="font-mono">api-sports.io</span> (gratis)</li>
                <li>Copiá tu API Key del dashboard</li>
                <li>Pegala en <span className="font-mono">server/.env</span> → <span className="font-mono">APISPORTS_KEY="tu-key"</span></li>
                <li>Reiniciá el servidor</li>
              </ol>
            </div>
          )}

          <button
            onClick={() => syncMutation.mutate()}
            disabled={!status?.apiConfigured || syncMutation.isPending}
            className={clsx(
              "flex items-center gap-2 px-5 py-2.5 rounded-lg font-semibold text-sm transition",
              "bg-blue-600 hover:bg-blue-500 text-white",
              "disabled:opacity-40 disabled:cursor-not-allowed"
            )}
          >
            <RefreshCw className={clsx("w-4 h-4", syncMutation.isPending && "animate-spin")} />
            {syncMutation.isPending ? "Sincronizando..." : "Sincronizar resultados"}
          </button>

          {syncMutation.isError && (
            <div className="mt-4 p-3 bg-red-500/10 border border-red-500/30 rounded-lg text-sm text-red-300">
              {(syncMutation.error as any)?.response?.data?.error ?? "Error al sincronizar"}
            </div>
          )}

          {/* Audit log */}
          {syncLog && (
            <div className="mt-5">
              <div className="flex items-center gap-3 mb-3">
                <p className="text-sm font-semibold text-white">
                  Resultado de sincronización · {format(new Date(syncLog.syncedAt), "dd MMM HH:mm", { locale: es })}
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
                      <span className={`fi fi-${teamFlagCode(r.homeTeam)}`} /> {r.homeTeam} vs <span className={`fi fi-${teamFlagCode(r.awayTeam)}`} /> {r.awayTeam}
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

        {/* ── Gestión de partidos ────────────────────────────────────────── */}
        <div>
          <h2 className="text-base font-bold text-white mb-4">Resultados manuales</h2>
          <p className="text-slate-400 text-sm mb-5">
            Usá esto solo como respaldo si la sincronización automática no encuentra el partido.
          </p>

          {/* Filtros */}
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
                <span className="text-center w-24">Resultado</span>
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
                  />
                ))}
                {matches.length === 0 && (
                  <div className="text-center py-8 text-slate-500 text-sm">No hay partidos en esta fase</div>
                )}
              </div>
            </div>
          )}
        </div>
      </main>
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
}

function MatchRow({ match, isEditing, editValues, onEditValues, onStartEdit, onConfirmEdit, onCancelEdit, isSaving, isEditingTeams, teamEditValues, onTeamEditValues, onConfirmTeams, onCancelTeams, isSavingTeams, onStartEditTeams }: MatchRowProps) {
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
              <span className={`fi fi-${teamFlagCode(match.homeTeam)}`} /> {match.homeTeam} <span className="text-slate-500">vs</span> <span className={`fi fi-${teamFlagCode(match.awayTeam)}`} /> {match.awayTeam}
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
        {format(new Date(match.scheduledDate), "dd MMM", { locale: es })}
      </div>

      {/* Resultado / editor */}
      <div className="w-24 flex flex-col items-center gap-1">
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
          <div className="flex flex-col items-center gap-0.5">
            <div className="flex items-center gap-1.5">
              <span className="text-sm font-bold text-green-400">
                {match.homeGoals} - {match.awayGoals}
              </span>
              <button onClick={onStartEdit}
                className="p-1 rounded text-slate-500 hover:text-slate-300 hover:bg-slate-700 transition">
                <Edit2 className="w-3 h-3" />
              </button>
            </div>
            {match.penaltyWinner && (
              <span className="text-[10px] text-purple-400">pen. {match.penaltyWinner === "home" ? "L" : "V"}</span>
            )}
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

// ── MiniStat ──────────────────────────────────────────────────────────────────

function MiniStat({ icon, label, value, color = "text-white" }: { icon: React.ReactNode; label: string; value: number; color?: string }) {
  return (
    <div className="bg-slate-800/50 border border-slate-700 rounded-xl p-4">
      <div className="flex items-center gap-2 mb-1 text-slate-500">{icon}<span className="text-xs">{label}</span></div>
      <p className={clsx("text-2xl font-bold", color)}>{value}</p>
    </div>
  );
}
