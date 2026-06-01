import { useState, useEffect } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "../store/authStore";
import { ArrowLeft, Plus, Hash, Users, Trophy, Crown, LogOut, X, Copy, Check } from "lucide-react";
import { formatMatchDay } from "../utils/dateUtils";
import clsx from "clsx";

interface League {
  id: string;
  name: string;
  code: string;
  ownerUsername: string;
  isOwner: boolean;
  memberCount: number;
  joinedAt: string;
  entryFee: number;
  paid: boolean;
}

export default function LeaguesPage() {
  const queryClient = useQueryClient();
  const [searchParams] = useSearchParams();
  const [modal, setModal] = useState<"create" | "join" | null>(null);

  useEffect(() => {
    const open = searchParams.get("open");
    if (open === "create" || open === "join") {
      setModal(open);
    }
  }, []);
  const [createName, setCreateName] = useState("");
  const [createFee, setCreateFee] = useState("");
  const [createPrize, setCreatePrize] = useState("");
  const [joinCode, setJoinCode] = useState("");
  const [error, setError] = useState("");

  const { data: leagues = [], isLoading } = useQuery<League[]>({
    queryKey: ["leagues"],
    queryFn: async () => (await api.get("/leagues")).data,
  });

  const createMutation = useMutation({
    mutationFn: async () => (await api.post("/leagues", {
      name: createName.trim(),
      entryFee: createFee ? parseInt(createFee) : 0,
      prizeDescription: createPrize.trim() || undefined,
    })).data,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["leagues"] });
      setModal(null);
      setCreateName("");
      setCreateFee("");
      setCreatePrize("");
      setError("");
    },
    onError: (e: any) => setError(e.response?.data?.error ?? "Error al crear"),
  });

  const joinMutation = useMutation({
    mutationFn: async (code: string) => (await api.post("/leagues/join", { code })).data,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["leagues"] });
      setModal(null);
      setJoinCode("");
      setError("");
    },
    onError: (e: any) => setError(e.response?.data?.error ?? "Error al unirse"),
  });

  const leaveMutation = useMutation({
    mutationFn: async (id: string) => (await api.delete(`/leagues/${id}/leave`)).data,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["leagues"] }),
    onError: (e: any) => alert(e.response?.data?.error ?? "Error al salir"),
  });

  const openModal = (type: "create" | "join") => {
    setError("");
    setCreateName("");
    setCreateFee("");
    setCreatePrize("");
    setJoinCode("");
    setModal(type);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
      <header className="bg-slate-800/50 backdrop-blur-md border-b border-slate-700 sticky top-0 z-40">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 py-4 flex items-center gap-4">
          <Link to="/dashboard" className="flex items-center gap-2 text-slate-400 hover:text-white transition text-sm font-medium">
            <ArrowLeft className="w-4 h-4" />
            <span className="hidden sm:inline">Dashboard</span>
          </Link>
          <div className="w-px h-5 bg-slate-700" />
          <div className="flex items-center gap-2">
            <Users className="w-5 h-5 text-blue-400" />
            <h1 className="text-lg font-bold text-white">Mis Ligas</h1>
          </div>
          <div className="ml-auto flex gap-2">
            <button
              onClick={() => openModal("join")}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-700 hover:bg-slate-600 text-slate-300 hover:text-white transition text-sm font-medium"
            >
              <Hash className="w-4 h-4" />
              Unirme
            </button>
            <button
              onClick={() => openModal("create")}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white transition text-sm font-medium"
            >
              <Plus className="w-4 h-4" />
              Crear
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-4 sm:px-6 py-8">
        {isLoading ? (
          <div className="space-y-3">
            {[1, 2].map((i) => <div key={i} className="h-28 bg-slate-700/40 rounded-xl animate-pulse" />)}
          </div>
        ) : leagues.length === 0 ? (
          <div className="relative bg-gradient-to-br from-purple-950/40 to-slate-800/60 border border-purple-700/30 rounded-2xl p-8 text-center overflow-hidden">
            <div className="absolute -top-10 -right-10 w-40 h-40 bg-purple-500/10 rounded-full blur-3xl pointer-events-none" />
            <div className="w-14 h-14 rounded-2xl bg-purple-500/20 border border-purple-500/30 flex items-center justify-center mx-auto mb-4">
              <Users className="w-7 h-7 text-purple-400" />
            </div>
            <p className="text-white font-bold text-lg mb-1">Todavía no estás en ninguna liga</p>
            <p className="text-slate-400 text-sm mb-6 max-w-xs mx-auto">
              Creá tu propia liga y compartí el código con amigos, o unite a una existente.
            </p>
            <div className="flex justify-center gap-3">
              <button onClick={() => openModal("join")} className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-slate-700 hover:bg-slate-600 text-slate-300 text-sm font-semibold transition">
                <Hash className="w-4 h-4" />
                Unirme con código
              </button>
              <button onClick={() => openModal("create")} className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-white text-sm font-semibold transition">
                <Plus className="w-4 h-4" />
                Crear liga
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-3">
            {leagues.map((league) => (
              <LeagueCard key={league.id} league={league} onLeave={() => {
                const msg = league.isOwner && league.memberCount > 1
                  ? `Sos el dueño de "${league.name}". Al salir, el ownership se transfiere al siguiente miembro. ¿Confirmar?`
                  : `¿Salir de "${league.name}"?`;
                if (confirm(msg)) leaveMutation.mutate(league.id);
              }} />
            ))}
          </div>
        )}
      </main>

      {/* Modal crear / unirse */}
      {modal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 px-4">
          <div className="bg-slate-800 border border-slate-700 rounded-2xl p-6 w-full max-w-sm shadow-2xl">
            <div className="flex items-center justify-between mb-5">
              <h3 className="text-base font-bold text-white">
                {modal === "create" ? "Crear nueva liga" : "Unirme con código"}
              </h3>
              <button onClick={() => setModal(null)} className="p-1.5 rounded-lg text-slate-500 hover:text-white hover:bg-slate-700 transition">
                <X className="w-4 h-4" />
              </button>
            </div>

            {modal === "create" ? (
              <>
                <label className="block text-xs text-slate-400 mb-1.5">Nombre de la liga</label>
                <input
                  autoFocus
                  value={createName}
                  onChange={(e) => { setCreateName(e.target.value); setError(""); }}
                  placeholder="Ej: Los Pibes del Trabajo"
                  maxLength={40}
                  className="w-full bg-slate-700 border border-slate-600 rounded-lg px-3 py-2.5 text-white text-sm outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/30 mb-4"
                />

                <label className="block text-xs text-slate-400 mb-1.5">
                  Monto de entrada <span className="text-slate-600">(opcional, en $ARS)</span>
                </label>
                <div className="relative mb-4">
                  <span className="absolute left-3 top-2.5 text-slate-500 text-sm">$</span>
                  <input
                    type="number"
                    min="0"
                    max="9999999"
                    value={createFee}
                    onChange={(e) => setCreateFee(e.target.value)}
                    placeholder="0"
                    className="w-full bg-slate-700 border border-slate-600 rounded-lg pl-7 pr-3 py-2.5 text-white text-sm outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/30"
                  />
                </div>

                {createFee && parseInt(createFee) > 0 && (
                  <>
                    <label className="block text-xs text-slate-400 mb-1.5">
                      Descripción del premio <span className="text-slate-600">(opcional)</span>
                    </label>
                    <input
                      value={createPrize}
                      onChange={(e) => setCreatePrize(e.target.value)}
                      placeholder="Ej: Cena para dos"
                      maxLength={100}
                      className="w-full bg-slate-700 border border-slate-600 rounded-lg px-3 py-2.5 text-white text-sm outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/30 mb-4"
                    />
                  </>
                )}

                {error && <p className="text-xs text-red-400 mb-3">{error}</p>}
                <button
                  onClick={() => createMutation.mutate()}
                  disabled={createName.trim().length < 2 || createMutation.isPending}
                  className="w-full py-2.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white font-semibold text-sm transition disabled:opacity-40"
                >
                  {createMutation.isPending ? "Creando..." : "Crear liga"}
                </button>
              </>
            ) : (
              <>
                <label className="block text-xs text-slate-400 mb-1.5">Código de invitación</label>
                <input
                  autoFocus
                  value={joinCode}
                  onChange={(e) => { setJoinCode(e.target.value.toUpperCase().slice(0, 6)); setError(""); }}
                  onKeyDown={(e) => e.key === "Enter" && joinCode.length === 6 && joinMutation.mutate(joinCode)}
                  placeholder="XXXXXX"
                  maxLength={6}
                  className="w-full bg-slate-700 border border-slate-600 rounded-lg px-3 py-2.5 text-white text-sm font-mono tracking-widest text-center outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/30 mb-4 uppercase"
                />
                {error && <p className="text-xs text-red-400 mb-3">{error}</p>}
                <button
                  onClick={() => joinMutation.mutate(joinCode)}
                  disabled={joinCode.length !== 6 || joinMutation.isPending}
                  className="w-full py-2.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white font-semibold text-sm transition disabled:opacity-40"
                >
                  {joinMutation.isPending ? "Uniéndome..." : "Unirme"}
                </button>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

// ── LeagueCard ────────────────────────────────────────────────────────────────

function LeagueCard({ league, onLeave }: { league: League; onLeave: () => void }) {
  const [copied, setCopied] = useState(false);

  const copyCode = (e: React.MouseEvent) => {
    e.preventDefault();
    navigator.clipboard.writeText(league.code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="relative bg-gradient-to-br from-purple-950/30 via-slate-800/50 to-slate-800/50 border border-purple-700/20 hover:border-purple-600/40 rounded-xl p-5 transition overflow-hidden">
      <div className="absolute -top-6 -right-6 w-24 h-24 bg-purple-500/5 rounded-full blur-xl pointer-events-none" />

      <div className="flex items-start gap-4">
        <div className="flex-1 min-w-0">
          {/* Nombre y badges */}
          <div className="flex items-center gap-2 mb-2 flex-wrap">
            <h2 className="text-base font-bold text-white truncate">{league.name}</h2>
            {league.isOwner && (
              <span className="flex items-center gap-1 text-[10px] font-bold bg-yellow-500/15 text-yellow-400 border border-yellow-500/25 px-1.5 py-0.5 rounded-full flex-shrink-0">
                <Crown className="w-2.5 h-2.5" /> Dueño
              </span>
            )}
          </div>

          {/* Código prominente */}
          <div className="flex items-center gap-2 mb-3 flex-wrap">
            <div className="flex items-center gap-2 bg-slate-700/60 border border-slate-600/60 rounded-lg px-3 py-1.5">
              <span className="text-[10px] text-slate-500 font-medium uppercase tracking-wide">Código</span>
              <span className="font-mono text-base font-black text-purple-300 tracking-widest">{league.code}</span>
              <button
                onClick={copyCode}
                className={clsx(
                  "ml-1 p-0.5 rounded transition",
                  copied ? "text-green-400" : "text-slate-500 hover:text-purple-400"
                )}
                title="Copiar código"
              >
                {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              </button>
            </div>
            <span className="flex items-center gap-1 text-xs text-slate-500">
              <Users className="w-3 h-3" />
              {league.memberCount} {league.memberCount === 1 ? "miembro" : "miembros"}
            </span>
            {league.entryFee > 0 && (
              <span className={clsx(
                "flex items-center gap-1 text-xs px-2 py-0.5 rounded-full border font-medium",
                league.paid
                  ? "text-green-400 bg-green-500/10 border-green-500/20"
                  : "text-yellow-400 bg-yellow-500/10 border-yellow-500/20"
              )}>
                {league.paid ? "✓ Pagado" : "⏳ Pendiente"} · ${league.entryFee.toLocaleString("es-AR")}
              </span>
            )}
          </div>

          <p className="text-[11px] text-slate-600">Desde {formatMatchDay(new Date(league.joinedAt))}</p>
        </div>

        {/* Acciones */}
        <div className="flex flex-col gap-2 flex-shrink-0">
          <Link
            to={`/leagues/${league.id}`}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-purple-600/25 hover:bg-purple-600/45 text-purple-300 hover:text-purple-200 border border-purple-500/30 transition text-sm font-medium"
          >
            <Trophy className="w-3.5 h-3.5" />
            Ver ranking
          </Link>
          <button
            onClick={onLeave}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-slate-600 hover:text-red-400 hover:bg-red-500/10 transition text-sm"
          >
            <LogOut className="w-3.5 h-3.5" />
            Salir
          </button>
        </div>
      </div>
    </div>
  );
}
