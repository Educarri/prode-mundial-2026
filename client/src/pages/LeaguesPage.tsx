import { useState } from "react";
import { Link } from "react-router-dom";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "../store/authStore";
import { ArrowLeft, Plus, Hash, Users, Trophy, Crown, LogOut, X } from "lucide-react";
import { format } from "date-fns";
import { es } from "date-fns/locale";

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
  const [modal, setModal] = useState<"create" | "join" | null>(null);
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
            {[1, 2].map((i) => <div key={i} className="h-24 bg-slate-700/40 rounded-xl animate-pulse" />)}
          </div>
        ) : leagues.length === 0 ? (
          <div className="text-center py-20">
            <Users className="w-12 h-12 text-slate-700 mx-auto mb-4" />
            <p className="text-slate-400 font-medium mb-1">No estás en ninguna liga</p>
            <p className="text-slate-600 text-sm mb-6">Creá una para jugar con amigos o unite con un código</p>
            <div className="flex justify-center gap-3">
              <button onClick={() => openModal("join")} className="px-4 py-2 rounded-lg bg-slate-700 hover:bg-slate-600 text-slate-300 text-sm font-medium transition">
                Unirme con código
              </button>
              <button onClick={() => openModal("create")} className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-sm font-medium transition">
                Crear liga
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-3">
            {leagues.map((league) => (
              <div key={league.id} className="bg-slate-800/50 border border-slate-700 rounded-xl p-5 flex items-center gap-4 hover:bg-slate-800/70 transition">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <h2 className="text-base font-bold text-white truncate">{league.name}</h2>
                    {league.isOwner && (
                      <span className="flex items-center gap-1 text-[10px] font-bold bg-yellow-500/20 text-yellow-400 border border-yellow-500/30 px-1.5 py-0.5 rounded flex-shrink-0">
                        <Crown className="w-2.5 h-2.5" /> Dueño
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-3 text-xs text-slate-500 flex-wrap">
                    <span className="flex items-center gap-1">
                      <Users className="w-3 h-3" />
                      {league.memberCount} {league.memberCount === 1 ? "miembro" : "miembros"}
                    </span>
                    <span className="font-mono bg-slate-700/60 px-1.5 py-0.5 rounded text-slate-400">
                      {league.code}
                    </span>
                    {league.entryFee > 0 && (
                      <span className={league.paid
                        ? "flex items-center gap-1 text-green-400 bg-green-500/10 border border-green-500/20 px-1.5 py-0.5 rounded"
                        : "flex items-center gap-1 text-yellow-400 bg-yellow-500/10 border border-yellow-500/20 px-1.5 py-0.5 rounded"
                      }>
                        {league.paid ? "✓ Pagado" : "⏳ Pendiente"} · ${league.entryFee.toLocaleString("es-AR")}
                      </span>
                    )}
                    <span>
                      Desde {format(new Date(league.joinedAt), "dd MMM", { locale: es })}
                    </span>
                  </div>
                </div>
                <div className="flex items-center gap-2 flex-shrink-0">
                  <Link
                    to={`/leagues/${league.id}`}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-600/20 hover:bg-blue-600/40 text-blue-300 hover:text-blue-200 transition text-sm font-medium"
                  >
                    <Trophy className="w-3.5 h-3.5" />
                    Ranking
                  </Link>
                  <button
                    onClick={() => {
                      const msg = league.isOwner && league.memberCount > 1
                        ? `Sos el dueño de "${league.name}". Al salir, el ownership se transfiere al siguiente miembro. ¿Confirmar?`
                        : `¿Salir de "${league.name}"?`;
                      if (confirm(msg)) leaveMutation.mutate(league.id);
                    }}
                    className="p-1.5 rounded-lg text-slate-600 hover:text-red-400 hover:bg-red-500/10 transition"
                  >
                    <LogOut className="w-4 h-4" />
                  </button>
                </div>
              </div>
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
