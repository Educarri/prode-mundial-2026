import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  Trophy, Target, Users, Shield, ChevronRight, Star, AlertTriangle,
} from "lucide-react";
import clsx from "clsx";

// ── WorldCupCountdown ─────────────────────────────────────────────────────────

const WORLD_CUP_START = new Date("2026-06-11T19:00:00Z");

function WorldCupCountdown() {
  const [ms, setMs] = useState(() => WORLD_CUP_START.getTime() - Date.now());
  useEffect(() => {
    const id = setInterval(() => setMs(WORLD_CUP_START.getTime() - Date.now()), 1000);
    return () => clearInterval(id);
  }, []);

  if (ms <= 0) return null;

  const total = ms;
  const days    = Math.floor(total / 86_400_000);
  const hours   = Math.floor((total % 86_400_000) / 3_600_000);
  const minutes = Math.floor((total % 3_600_000) / 60_000);
  const seconds = Math.floor((total % 60_000) / 1000);
  const pad = (n: number) => String(n).padStart(2, "0");

  const units = [
    { val: days,    label: "días" },
    { val: hours,   label: "horas" },
    { val: minutes, label: "minutos" },
    { val: seconds, label: "segundos" },
  ];

  return (
    <div className="mt-12 flex flex-col items-center gap-4">
      <p className="text-xs font-semibold text-slate-500 uppercase tracking-widest">Faltan para el Mundial</p>
      <div className="flex items-start gap-3 sm:gap-4">
        {units.map(({ val, label }, i) => (
          <div key={label} className="flex items-start gap-3 sm:gap-4">
            <div className="flex flex-col items-center">
              <div className="bg-slate-800/80 border border-slate-700 rounded-xl px-3 sm:px-5 py-3 min-w-[60px] sm:min-w-[72px] text-center shadow-lg">
                <span className="text-3xl sm:text-4xl font-black text-white font-mono tabular-nums">
                  {label === "dias" ? days : pad(val)}
                </span>
              </div>
              <span className="text-[11px] text-slate-500 mt-2 font-medium">{label}</span>
            </div>
            {i < 3 && <span className="text-2xl font-black text-slate-600 mt-2.5">:</span>}
          </div>
        ))}
      </div>
      <p className="text-[11px] text-slate-600">México vs Sudáfrica · 11 Jun 2026 · 16:00 ART</p>
    </div>
  );
}

// ── CountStat ─────────────────────────────────────────────────────────────────

function CountStat({ target, label, suffix = "" }: { target: number; label: string; suffix?: string }) {
  const [count, setCount] = useState(0);
  useEffect(() => {
    const duration = 1400;
    const start = Date.now();
    const step = () => {
      const elapsed = Date.now() - start;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setCount(Math.round(eased * target));
      if (progress < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }, [target]);
  return (
    <div className="text-center">
      <p className="text-3xl font-black text-white tabular-nums">{count}{suffix}</p>
      <p className="text-xs text-slate-500 mt-0.5">{label}</p>
    </div>
  );
}

// ── Landing Page ──────────────────────────────────────────────────────────────

const FEATURES = [
  {
    icon: <Trophy className="w-6 h-6" />,
    color: "from-yellow-500/20 to-orange-500/20 border-yellow-500/30 text-yellow-400",
    title: "104 Partidos",
    desc: "Predecí todos los partidos del Mundial, desde la fase de grupos hasta la gran final.",
  },
  {
    icon: <Target className="w-6 h-6" />,
    color: "from-blue-500/20 to-cyan-500/20 border-blue-500/30 text-blue-400",
    title: "Sistema de puntos",
    desc: "12 pts por resultado exacto · 5 pts por ganador · +1 pt por cada gol individual acertado.",
  },
  {
    icon: <Users className="w-6 h-6" />,
    color: "from-purple-500/20 to-pink-500/20 border-purple-500/30 text-purple-400",
    title: "Ligas privadas",
    desc: "Crea tu grupo, invita amigos con un código y competí en un ranking propio.",
  },
  {
    icon: <Shield className="w-6 h-6" />,
    color: "from-green-500/20 to-emerald-500/20 border-green-500/30 text-green-400",
    title: "Cierre automático",
    desc: "Las predicciones se cierran 2 horas antes de cada partido. Sin trampas.",
  },
];

const PHASES = [
  { label: "Ronda de 32", matches: "16 partidos", dates: "3-10 Jul" },
  { label: "Octavos de final", matches: "8 partidos", dates: "13-17 Jul" },
  { label: "Cuartos de final", matches: "4 partidos", dates: "19-21 Jul" },
  { label: "Semifinales", matches: "2 partidos", dates: "24-25 Jul" },
  { label: "Final", matches: "1 partido", dates: "29 Jul" },
];

export default function LandingPage() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 text-white">

      {/* ── Nav ── */}
      <nav className="sticky top-0 z-40 bg-slate-900/80 backdrop-blur-md border-b border-slate-800">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <span className="text-2xl">🏆</span>
            <span className="text-lg font-bold text-white">Prode Mundial 2026</span>
          </div>
          <button
            onClick={() => navigate("/auth")}
            className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-sm font-semibold transition"
          >
            Ingresar
          </button>
        </div>
      </nav>

      {/* ── Hero ── */}
      <section className="relative overflow-hidden py-20 sm:py-28 px-4">
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          <div className="absolute inset-0" style={{ backgroundImage: "repeating-linear-gradient(90deg, transparent, transparent 70px, rgba(0,80,0,0.07) 70px, rgba(0,80,0,0.07) 140px)" }} />
          <div className="absolute -top-32 left-1/4 w-[500px] h-[500px] bg-blue-600/10 rounded-full blur-3xl" />
          <div className="absolute top-20 right-0 w-96 h-96 bg-purple-600/10 rounded-full blur-3xl" />
          <div className="absolute bottom-0 left-0 w-72 h-72 bg-green-600/8 rounded-full blur-3xl" />
        </div>

        <div className="relative max-w-4xl mx-auto text-center">
          <div className="flex justify-center items-center gap-4 mb-8">
            <span className="fi fi-us text-4xl rounded shadow-lg" />
            <span className="inline-block animate-spin text-3xl select-none" style={{ animationDuration: "9s" }}>⚽</span>
            <span className="fi fi-ca text-4xl rounded shadow-lg" />
            <span className="inline-block animate-spin text-3xl select-none" style={{ animationDuration: "9s", animationDirection: "reverse" }}>⚽</span>
            <span className="fi fi-mx text-4xl rounded shadow-lg" />
          </div>

          <div className="inline-flex items-center gap-2 bg-blue-500/10 border border-blue-500/30 text-blue-300 text-xs font-semibold px-3 py-1.5 rounded-full mb-6">
            <Star className="w-3 h-3" />
            Copa Mundial FIFA 2026 · 11 Jun – 29 Jul
          </div>

          <h1 className="text-5xl sm:text-6xl lg:text-7xl font-black mb-6 leading-tight">
            El prode del{" "}
            <span className="bg-gradient-to-r from-blue-400 via-cyan-400 to-blue-500 bg-clip-text text-transparent">
              Mundial 2026
            </span>
          </h1>

          <p className="text-xl text-slate-400 mb-10 max-w-2xl mx-auto leading-relaxed">
            Predecí los 104 partidos, ganá puntos, armá tu liga privada con amigos y seguí el torneo en tiempo real.
          </p>

          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <button
              onClick={() => navigate("/auth")}
              className="flex items-center justify-center gap-2 px-8 py-3.5 rounded-xl bg-gradient-to-r from-blue-600 to-blue-500 hover:from-blue-500 hover:to-blue-400 text-white font-bold text-base transition shadow-lg shadow-blue-500/20"
            >
              Empezar gratis
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          <WorldCupCountdown />

          <div className="flex justify-center gap-8 mt-14 flex-wrap">
            <CountStat target={48} label="Selecciones" />
            <CountStat target={104} label="Partidos" />
            <CountStat target={3} label="Sedes" />
            <CountStat target={49} label="Días de torneo" suffix=" días" />
          </div>
        </div>
      </section>

      {/* ── Features ── */}
      <section className="py-20 px-4 border-t border-slate-800">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-white mb-3">¿Cómo funciona?</h2>
            <p className="text-slate-400">Todo lo que necesitas para vivir el Mundial de otra manera</p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {FEATURES.map((f) => (
              <div
                key={f.title}
                className={clsx(
                  "bg-gradient-to-br border rounded-2xl p-5 flex flex-col gap-3",
                  f.color
                )}
              >
                <div className={clsx("w-10 h-10 rounded-xl flex items-center justify-center bg-white/5", f.color.split(" ")[3])}>
                  {f.icon}
                </div>
                <h3 className="font-bold text-white text-base">{f.title}</h3>
                <p className="text-sm text-slate-400 leading-relaxed">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Ligas privadas ── */}
      <section className="py-20 px-4 border-t border-slate-800 bg-gradient-to-b from-slate-900 to-purple-950/20">
        <div className="max-w-5xl mx-auto">
          {/* Header */}
          <div className="text-center mb-12">
            <div className="inline-flex items-center gap-2 bg-purple-500/10 border border-purple-500/25 rounded-full px-4 py-1.5 mb-5">
              <Users className="w-4 h-4 text-purple-400" />
              <span className="text-sm text-purple-300 font-medium">Ligas privadas</span>
            </div>
            <h2 className="text-3xl sm:text-4xl font-bold text-white mb-3">Jugá con tu grupo</h2>
            <p className="text-slate-400 max-w-lg mx-auto">
              Crea tu propia liga, invita amigos con un código único y competí en tu propio ranking privado.
            </p>
          </div>

          {/* Two-column: benefits + mockup */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-center mb-10">
            {/* Beneficios */}
            <div className="space-y-4">
              {[
                { emoji: "🔗", title: "Crea y compartí", desc: "Generás tu liga con un código único y lo compartís con quien quieras." },
                { emoji: "🏅", title: "Acordá el premio", desc: "Los participantes acuerdan libremente entre ellos lo que quieran poner en juego." },
                { emoji: "✅", title: "El dueño gestiona", desc: "El creador de la liga puede marcar quién pagó y administrar la participación." },
                { emoji: "📊", title: "Ranking en tiempo real", desc: "Cada resultado actualiza el ranking automáticamente — sin necesidad de calcular nada a mano." },
              ].map(({ emoji, title, desc }) => (
                <div key={title} className="flex items-start gap-4 p-4 bg-slate-800/40 border border-slate-700/60 rounded-xl hover:border-purple-700/30 transition">
                  <span className="text-2xl flex-shrink-0">{emoji}</span>
                  <div>
                    <h3 className="font-bold text-white mb-0.5">{title}</h3>
                    <p className="text-sm text-slate-400">{desc}</p>
                  </div>
                </div>
              ))}
            </div>

            {/* Mockup visual de una liga */}
            <div className="bg-slate-800/80 border border-purple-700/30 rounded-2xl overflow-hidden shadow-2xl shadow-purple-950/40">
              {/* Header de la liga */}
              <div className="bg-gradient-to-r from-purple-950/80 to-slate-800 px-5 py-4 border-b border-slate-700/60">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-base font-bold text-white">Los Pibes del Trabajo</h3>
                    <div className="flex items-center gap-2 mt-1 flex-wrap">
                      <span className="text-[10px] text-slate-500 uppercase tracking-wide">Código</span>
                      <span className="font-mono text-sm font-black text-purple-300 tracking-widest bg-purple-500/10 px-2 py-0.5 rounded">PBT482</span>
                      <span className="text-xs text-slate-600">· 5 miembros</span>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-[10px] text-slate-500">Tu posición</p>
                    <p className="text-3xl font-black text-white">#2</p>
                  </div>
                </div>
              </div>

              {/* Ranking */}
              {[
                { pos: 1, name: "Rodrigo", pts: 142, medal: "🥇", paid: true },
                { pos: 2, name: "Vos", pts: 138, medal: "🥈", isMe: true, paid: true },
                { pos: 3, name: "Fernando", pts: 121, medal: "🥉", paid: true },
                { pos: 4, name: "Martina", pts: 108, medal: null, paid: false },
                { pos: 5, name: "Gustavo", pts: 97, medal: null, paid: false },
              ].map(({ pos, name, pts, medal, isMe, paid }) => (
                <div
                  key={pos}
                  className={clsx(
                    "flex items-center gap-4 px-5 py-3 border-b border-slate-700/40",
                    isMe && "bg-blue-600/10 border-l-2 border-l-blue-500"
                  )}
                >
                  <div className="w-8 text-center flex-shrink-0">
                    {medal ? <span className="text-base">{medal}</span> : <span className="text-xs font-bold text-slate-500">#{pos}</span>}
                  </div>
                  <div className="flex-1 min-w-0">
                    <span className={clsx("text-sm font-semibold", isMe ? "text-blue-300" : "text-white")}>
                      {name}
                    </span>
                    {isMe && <span className="ml-1 text-[10px] text-blue-400">(vos)</span>}
                  </div>
                  <span className={clsx("text-[10px] px-1.5 py-0.5 rounded font-semibold mr-2", paid ? "bg-green-500/15 text-green-400" : "bg-slate-700 text-slate-500")}>
                    {paid ? "✓ Pagó" : "Pendiente"}
                  </span>
                  <span className={clsx("font-bold tabular-nums text-sm", isMe ? "text-blue-300" : pos === 1 ? "text-yellow-400" : "text-slate-200")}>
                    {pts} pts
                  </span>
                </div>
              ))}

              {/* Footer del mockup */}
              <div className="px-5 py-3 bg-slate-900/40 text-center">
                <p className="text-[11px] text-slate-600">💰 Entrada: $5.000 ARS · Pozo: $25.000 ARS</p>
              </div>
            </div>
          </div>

          {/* CTA */}
          <div className="text-center mb-8">
            <button
              onClick={() => navigate("/auth")}
              className="inline-flex items-center gap-2 px-8 py-3.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-bold text-base transition shadow-lg shadow-purple-900/40"
            >
              <Users className="w-5 h-5" />
              Crear mi liga gratis
            </button>
            <p className="text-xs text-slate-600 mt-3">Sin registro de tarjeta · Gratis para todos</p>
          </div>

          {/* Disclaimer */}
          <div className="bg-amber-500/5 border border-amber-500/20 rounded-2xl p-5 flex gap-4">
            <div className="flex-shrink-0 mt-0.5">
              <AlertTriangle className="w-5 h-5 text-amber-400" />
            </div>
            <div>
              <p className="text-sm font-semibold text-amber-300 mb-1">Aviso importante</p>
              <p className="text-sm text-slate-400 leading-relaxed">
                Prode Mundial 2026 es una plataforma de predicciones. Cualquier acuerdo económico entre los participantes de una liga es de exclusiva responsabilidad de sus miembros. El creador de la liga es el único responsable de gestionar y verificar los pagos acordados. Este sitio no interviene, no media ni se responsabiliza en ningún caso por el uso o destino de los fondos acordados entre particulares.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ── Fases del torneo ── */}
      <section className="py-20 px-4 border-t border-slate-800">
        <div className="max-w-3xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-white mb-3">Fases del torneo</h2>
            <p className="text-slate-400">Predecí en cada etapa y acumulá puntos hasta la final</p>
          </div>

          <div className="bg-slate-800/50 border border-slate-700 rounded-2xl p-6 mb-4">
            <div className="flex items-center justify-between">
              <div>
                <span className="text-xs font-bold text-blue-400 bg-blue-500/10 border border-blue-500/20 px-2 py-0.5 rounded mb-2 inline-block">Activo ahora</span>
                <h3 className="text-lg font-bold text-white">Fase de Grupos</h3>
                <p className="text-sm text-slate-400">12 grupos de 4 · 72 partidos · 11 Jun – 2 Jul</p>
              </div>
              <div className="text-4xl">🏟️</div>
            </div>
            <div className="mt-4 grid grid-cols-6 gap-1.5">
              {"ABCDEFGHIJKL".split("").map((g) => (
                <div key={g} className="bg-slate-700/60 rounded-lg py-1.5 text-center text-xs font-bold text-slate-300">
                  {g}
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-3">
            {PHASES.map((p) => (
              <div key={p.label} className="bg-slate-800/30 border border-slate-700/60 rounded-xl px-5 py-4 flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-semibold text-white">{p.label}</h3>
                  <p className="text-xs text-slate-500">{p.matches}</p>
                </div>
                <span className="text-xs text-slate-500 font-mono">{p.dates}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA Final ── */}
      <section className="py-20 px-4 border-t border-slate-800">
        <div className="max-w-2xl mx-auto text-center">
          <h2 className="text-3xl sm:text-4xl font-black text-white mb-4">
            ¿Listo para jugar?
          </h2>
          <p className="text-slate-400 mb-8">
            Ingresá con Google, invitá a tus amigos y empezá a predecir antes de que arranque el Mundial.
          </p>
          <button
            onClick={() => navigate("/auth")}
            className="inline-flex items-center gap-2 px-8 py-3.5 rounded-xl bg-gradient-to-r from-blue-600 to-blue-500 hover:from-blue-500 hover:to-blue-400 text-white font-bold text-base transition shadow-lg shadow-blue-500/20"
          >
            Empezar ahora — es gratis
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </section>

      {/* ── Footer ── */}
      <footer className="border-t border-slate-800 py-10 px-4">
        <div className="max-w-4xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-6">

          {/* Autor */}
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white font-bold text-sm flex-shrink-0">
              EC
            </div>
            <div className="text-left">
              <p className="text-sm font-semibold text-white">Carrizo Eduardo</p>
              <a
                href="https://www.linkedin.com/in/carrizo-eduardo/"
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs text-blue-400 hover:text-blue-300 transition"
              >
                linkedin.com/in/carrizo-eduardo
              </a>
            </div>
          </div>

          {/* Centro */}
          <p className="text-slate-600 text-xs text-center">
            Prode Mundial 2026 · Proyecto personal · No oficial
          </p>

          {/* Cafecito */}
          {import.meta.env.VITE_CAFECITO_USER && (
            <a
              href={`https://cafecito.app/${import.meta.env.VITE_CAFECITO_USER}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#FF5A5A]/10 hover:bg-[#FF5A5A]/20 border border-[#FF5A5A]/30 text-[#FF8080] hover:text-[#FF5A5A] text-xs font-medium transition flex-shrink-0"
            >
              ☕ Cafecito
            </a>
          )}
        </div>
      </footer>
    </div>
  );
}
