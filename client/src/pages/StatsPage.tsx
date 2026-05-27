import { useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { api } from "../store/authStore";
import { useAuthStore } from "../store/authStore";
import {
  RadialBarChart, RadialBar, Tooltip, ResponsiveContainer,
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Legend,
  LineChart, Line,
} from "recharts";
import { ArrowLeft, Trophy, Target, TrendingUp, AlertCircle, HelpCircle } from "lucide-react";
import clsx from "clsx";

interface MyStats {
  summary: {
    totalPoints: number;
    exactas: number;
    ganador: number;
    parcial: number;
    mal: number;
    sinPredecir: number;
    totalPredicted: number;
  };
  byJornada: { label: string; pts: number; exactas: number; ganador: number; mal: number }[];
  evolution: { date: string; pts: number; cumulative: number }[];
}

const DONUT_COLORS = {
  exactas: "#22c55e",
  ganador: "#3b82f6",
  mal: "#ef4444",
  sinPredecir: "#475569",
};

function StatPill({
  label, value, color, desc,
}: { label: string; value: number; color: string; desc: string }) {
  return (
    <div className={clsx("rounded-xl p-4 border flex flex-col gap-1", color)}>
      <p className="text-xs text-slate-400">{label}</p>
      <p className="text-3xl font-black text-white">{value}</p>
      <p className="text-[11px] text-slate-500 leading-tight">{desc}</p>
    </div>
  );
}

function formatDate(iso: string) {
  const [, m, d] = iso.split("-");
  return `${d}/${m}`;
}

export default function StatsPage() {
  const navigate = useNavigate();
  const { user } = useAuthStore();

  const { data, isLoading, isError } = useQuery<MyStats>({
    queryKey: ["my-stats"],
    queryFn: async () => (await api.get("/scores/my-stats")).data,
  });

  const s = data?.summary;
  const totalPlayed = s ? s.exactas + s.ganador + s.parcial + s.mal : 0;

  const donutData = s
    ? [
        { name: "Sin predecir", value: s.sinPredecir, fill: DONUT_COLORS.sinPredecir },
        { name: "Mal",          value: s.mal,          fill: DONUT_COLORS.mal },
        { name: "Ganador",      value: s.ganador,      fill: DONUT_COLORS.ganador },
        { name: "Exactas",      value: s.exactas,      fill: DONUT_COLORS.exactas },
      ].filter((d) => d.value > 0)
    : [];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
      {/* Header */}
      <header className="bg-slate-800/50 backdrop-blur-md border-b border-slate-700 sticky top-0 z-40">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-4 flex items-center gap-4">
          <button
            onClick={() => navigate("/dashboard")}
            className="p-2 rounded-lg bg-slate-700/50 hover:bg-slate-700 text-slate-300 hover:text-white transition"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <h1 className="text-lg font-bold text-white">Mis estadísticas</h1>
            <p className="text-xs text-slate-400">{user?.username}</p>
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 sm:px-6 py-8">
        {isLoading && (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-8">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="h-24 bg-slate-700/40 rounded-xl animate-pulse" />
            ))}
          </div>
        )}

        {isError && (
          <div className="flex items-center gap-3 p-4 bg-red-500/10 border border-red-500/20 rounded-xl text-red-300 mb-8">
            <AlertCircle className="w-5 h-5 flex-shrink-0" />
            <p className="text-sm">No se pudieron cargar las estadísticas.</p>
          </div>
        )}

        {s && (
          <>
            {/* Summary pills */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-8">
              <StatPill
                label="Exactas 🎯"
                value={s.exactas}
                color="bg-green-500/10 border-green-500/20"
                desc="Resultado exacto · 12 pts"
              />
              <StatPill
                label="Ganador ✅"
                value={s.ganador}
                color="bg-blue-500/10 border-blue-500/20"
                desc="Ganador correcto · 5–7 pts"
              />
              <StatPill
                label="Errores ❌"
                value={s.mal}
                color="bg-red-500/10 border-red-500/20"
                desc="Resultado incorrecto · 0 pts"
              />
              <StatPill
                label="Sin predecir"
                value={s.sinPredecir}
                color="bg-slate-700/40 border-slate-600/40"
                desc="Partidos jugados sin predicción"
              />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
              {/* Donut */}
              <div className="bg-slate-800/50 border border-slate-700 rounded-2xl p-5">
                <h2 className="text-sm font-bold text-white mb-1">Distribución de resultados</h2>
                <p className="text-[11px] text-slate-500 mb-4">
                  Sobre {totalPlayed} partidos jugados con predicción
                </p>
                {totalPlayed === 0 ? (
                  <EmptyChart />
                ) : (
                  <ResponsiveContainer width="100%" height={220}>
                    <RadialBarChart
                      innerRadius="30%"
                      outerRadius="90%"
                      data={donutData}
                      startAngle={90}
                      endAngle={-270}
                    >
                      <RadialBar dataKey="value" cornerRadius={4} label={false} />
                      <Tooltip
                        contentStyle={{ background: "#1e293b", border: "1px solid #334155", borderRadius: 8, fontSize: 12 }}
                        formatter={(val) => [`${val} partidos`]}
                      />
                      <Legend
                        iconType="circle"
                        iconSize={8}
                        wrapperStyle={{ fontSize: 11, color: "#94a3b8" }}
                      />
                    </RadialBarChart>
                  </ResponsiveContainer>
                )}
              </div>

              {/* Puntos totales card */}
              <div className="bg-slate-800/50 border border-slate-700 rounded-2xl p-5 flex flex-col justify-between">
                <h2 className="text-sm font-bold text-white mb-4">Resumen global</h2>
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2 text-slate-400 text-sm">
                      <Trophy className="w-4 h-4 text-yellow-400" />
                      Puntos totales
                    </div>
                    <span className="text-2xl font-black text-white">{s.totalPoints}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2 text-slate-400 text-sm">
                      <Target className="w-4 h-4 text-green-400" />
                      Predicciones realizadas
                    </div>
                    <span className="text-xl font-bold text-white">{s.totalPredicted}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2 text-slate-400 text-sm">
                      <TrendingUp className="w-4 h-4 text-blue-400" />
                      Precisión (sobre jugados)
                    </div>
                    <span className="text-xl font-bold text-white">
                      {totalPlayed > 0
                        ? `${Math.round(((s.exactas + s.ganador) / totalPlayed) * 100)}%`
                        : "—"}
                    </span>
                  </div>
                  {s.exactas > 0 && (
                    <div className="mt-2 p-3 rounded-lg bg-green-500/10 border border-green-500/20 text-center">
                      <p className="text-xs text-green-400 font-semibold">
                        🎯 {s.exactas} resultado{s.exactas > 1 ? "s" : ""} exacto{s.exactas > 1 ? "s" : ""}
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Por jornada */}
            {data.byJornada.length > 0 && (
              <div className="bg-slate-800/50 border border-slate-700 rounded-2xl p-5 mb-6">
                <h2 className="text-sm font-bold text-white mb-4">Puntos por jornada</h2>
                <ResponsiveContainer width="100%" height={200}>
                  <BarChart data={data.byJornada} barGap={4}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#334155" vertical={false} />
                    <XAxis dataKey="label" tick={{ fontSize: 11, fill: "#94a3b8" }} axisLine={false} tickLine={false} />
                    <YAxis tick={{ fontSize: 11, fill: "#94a3b8" }} axisLine={false} tickLine={false} />
                    <Tooltip
                      contentStyle={{ background: "#1e293b", border: "1px solid #334155", borderRadius: 8, fontSize: 12 }}
                      cursor={{ fill: "rgba(255,255,255,0.03)" }}
                    />
                    <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: 11, color: "#94a3b8" }} />
                    <Bar dataKey="exactas" name="Exactas" fill="#22c55e" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="ganador" name="Ganador" fill="#3b82f6" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="mal" name="Errores" fill="#ef4444" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}

            {/* Evolución de puntos acumulados */}
            {data.evolution.length > 1 && (
              <div className="bg-slate-800/50 border border-slate-700 rounded-2xl p-5">
                <h2 className="text-sm font-bold text-white mb-1">Evolución de puntos</h2>
                <p className="text-[11px] text-slate-500 mb-4">Puntos acumulados partido a partido</p>
                <ResponsiveContainer width="100%" height={200}>
                  <LineChart data={data.evolution}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#334155" vertical={false} />
                    <XAxis dataKey="date" tickFormatter={formatDate} tick={{ fontSize: 10, fill: "#94a3b8" }} axisLine={false} tickLine={false} />
                    <YAxis tick={{ fontSize: 11, fill: "#94a3b8" }} axisLine={false} tickLine={false} />
                    <Tooltip
                      contentStyle={{ background: "#1e293b", border: "1px solid #334155", borderRadius: 8, fontSize: 12 }}
                      labelFormatter={(label) => formatDate(String(label))}
                      formatter={(val, name) => [val, name === "cumulative" ? "Total acumulado" : "Pts del día"]}
                    />
                    <Line type="monotone" dataKey="cumulative" name="cumulative" stroke="#3b82f6" strokeWidth={2} dot={{ r: 3, fill: "#3b82f6" }} activeDot={{ r: 5 }} />
                    <Line type="monotone" dataKey="pts" name="pts" stroke="#22c55e" strokeWidth={1.5} strokeDasharray="4 2" dot={false} />
                  </LineChart>
                </ResponsiveContainer>
                <div className="flex gap-4 mt-2 justify-center">
                  <span className="flex items-center gap-1.5 text-[11px] text-slate-400"><span className="w-4 h-0.5 bg-blue-500 inline-block" /> Total acumulado</span>
                  <span className="flex items-center gap-1.5 text-[11px] text-slate-400"><span className="w-4 h-0.5 bg-green-500 inline-block border-dashed" style={{borderTop:"2px dashed #22c55e", background:"none"}} /> Pts del día</span>
                </div>
              </div>
            )}

            {totalPlayed === 0 && (
              <div className="text-center py-16">
                <HelpCircle className="w-12 h-12 text-slate-600 mx-auto mb-3" />
                <p className="text-slate-400 text-sm">Aún no hay partidos jugados con predicciones tuyas.</p>
                <p className="text-slate-500 text-xs mt-1">Los gráficos aparecerán cuando arranque el Mundial.</p>
              </div>
            )}
          </>
        )}
      </main>
    </div>
  );
}

function EmptyChart() {
  return (
    <div className="h-[220px] flex items-center justify-center">
      <p className="text-slate-500 text-sm">Sin datos aún</p>
    </div>
  );
}
