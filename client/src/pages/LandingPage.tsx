import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuthStore } from "../store/authStore";
import {
  Mail, Lock, User, AlertCircle, Loader, X, Eye, EyeOff,
  Trophy, Target, Users, Shield, ChevronRight, Star,
} from "lucide-react";
import clsx from "clsx";

// ── Auth Modal ────────────────────────────────────────────────────────────────

type AuthMode = "login" | "register";

interface AuthModalProps {
  initialMode: AuthMode;
  onClose: () => void;
}

function AuthModal({ initialMode, onClose }: AuthModalProps) {
  const navigate = useNavigate();
  const { login, register, error, isLoading, clearError } = useAuthStore();
  const [mode, setMode] = useState<AuthMode>(initialMode);
  const [form, setForm] = useState({ email: "", username: "", password: "", confirmPassword: "" });
  const [consents, setConsents] = useState({ age: false, terms: false });
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const handleField = (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm((p) => ({ ...p, [e.target.name]: e.target.value }));
    setFieldErrors((p) => { const n = { ...p }; delete n[e.target.name]; return n; });
    clearError();
  };

  const switchMode = (m: AuthMode) => {
    setMode(m);
    setForm({ email: "", username: "", password: "", confirmPassword: "" });
    setConsents({ age: false, terms: false });
    setFieldErrors({});
    setShowPassword(false);
    setShowConfirm(false);
    clearError();
  };

  const validate = () => {
    const errors: Record<string, string> = {};
    if (!form.email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) errors.email = "Email inválido";
    if (!form.password) errors.password = "Contraseña requerida";
    if (mode === "register") {
      if (form.password.length < 8) errors.password = "Mínimo 8 caracteres";
      else if (!/[A-Z]/.test(form.password)) errors.password = "Necesita mayúscula";
      else if (!/[0-9]/.test(form.password)) errors.password = "Necesita número";
      if (!form.username || form.username.length < 3) errors.username = "Mínimo 3 caracteres";
      if (form.password !== form.confirmPassword) errors.confirmPassword = "No coinciden";
      if (!consents.age) errors.age = "Debés confirmar que sos mayor de 18 años";
      if (!consents.terms) errors.terms = "Debés aceptar los términos";
    }
    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    try {
      if (mode === "login") await login(form.email, form.password);
      else await register(form.email, form.username, form.password);
      navigate("/dashboard");
    } catch {}
  };

  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-slate-800 border border-slate-700 rounded-2xl w-full max-w-md shadow-2xl relative">
        {/* Close */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-1.5 rounded-lg text-slate-500 hover:text-white hover:bg-slate-700 transition"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Header */}
        <div className="px-5 sm:px-8 pt-6 sm:pt-8 pb-5 sm:pb-6 border-b border-slate-700">
          <div className="flex gap-1 bg-slate-700/60 p-1 rounded-lg mb-1">
            {(["login", "register"] as AuthMode[]).map((m) => (
              <button
                key={m}
                onClick={() => switchMode(m)}
                className={clsx(
                  "flex-1 py-2 text-sm font-semibold rounded-md transition",
                  mode === m ? "bg-blue-600 text-white shadow" : "text-slate-400 hover:text-white"
                )}
              >
                {m === "login" ? "Iniciar sesión" : "Registrarse"}
              </button>
            ))}
          </div>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="px-5 sm:px-8 py-5 sm:py-6 space-y-4">
          {error && (
            <div className="p-3 bg-red-500/10 border border-red-500/30 rounded-lg flex items-start gap-2">
              <AlertCircle className="w-4 h-4 text-red-400 flex-shrink-0 mt-0.5" />
              <p className="text-red-300 text-sm">{error}</p>
            </div>
          )}

          {/* Email */}
          <div>
            <label className="block text-xs font-medium text-slate-400 mb-1.5">Email</label>
            <div className="relative">
              <Mail className="absolute left-3 top-2.5 w-4 h-4 text-slate-500" />
              <input
                name="email" type="email" value={form.email} onChange={handleField}
                placeholder="tu@email.com" disabled={isLoading}
                className={clsx(
                  "w-full pl-9 pr-3 py-2.5 bg-slate-700/60 border rounded-lg text-white text-sm placeholder-slate-500 outline-none transition",
                  "focus:border-blue-500 focus:ring-1 focus:ring-blue-500/30",
                  fieldErrors.email ? "border-red-500" : "border-slate-600"
                )}
              />
            </div>
            {fieldErrors.email && <p className="mt-1 text-xs text-red-400">{fieldErrors.email}</p>}
          </div>

          {/* Username (solo registro) */}
          {mode === "register" && (
            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1.5">Nombre de usuario</label>
              <div className="relative">
                <User className="absolute left-3 top-2.5 w-4 h-4 text-slate-500" />
                <input
                  name="username" type="text" value={form.username} onChange={handleField}
                  placeholder="tu_username" disabled={isLoading}
                  className={clsx(
                    "w-full pl-9 pr-3 py-2.5 bg-slate-700/60 border rounded-lg text-white text-sm placeholder-slate-500 outline-none transition",
                    "focus:border-blue-500 focus:ring-1 focus:ring-blue-500/30",
                    fieldErrors.username ? "border-red-500" : "border-slate-600"
                  )}
                />
              </div>
              {fieldErrors.username && <p className="mt-1 text-xs text-red-400">{fieldErrors.username}</p>}
            </div>
          )}

          {/* Password */}
          <div>
            <label className="block text-xs font-medium text-slate-400 mb-1.5">Contraseña</label>
            <div className="relative">
              <Lock className="absolute left-3 top-2.5 w-4 h-4 text-slate-500" />
              <input
                name="password" type={showPassword ? "text" : "password"} value={form.password} onChange={handleField}
                placeholder="••••••••" disabled={isLoading}
                className={clsx(
                  "w-full pl-9 pr-10 py-2.5 bg-slate-700/60 border rounded-lg text-white text-sm placeholder-slate-500 outline-none transition",
                  "focus:border-blue-500 focus:ring-1 focus:ring-blue-500/30",
                  fieldErrors.password ? "border-red-500" : "border-slate-600"
                )}
              />
              <button type="button" onClick={() => setShowPassword((p) => !p)} className="absolute right-3 top-2.5 text-slate-500 hover:text-slate-300 transition">
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
            {fieldErrors.password
              ? <p className="mt-1 text-xs text-red-400">{fieldErrors.password}</p>
              : mode === "register" && <p className="mt-1 text-xs text-slate-600">Mínimo 8 caracteres, una mayúscula y un número</p>
            }
          </div>

          {/* Confirm password (solo registro) */}
          {mode === "register" && (
            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1.5">Confirmar contraseña</label>
              <div className="relative">
                <Lock className="absolute left-3 top-2.5 w-4 h-4 text-slate-500" />
                <input
                  name="confirmPassword" type={showConfirm ? "text" : "password"} value={form.confirmPassword} onChange={handleField}
                  placeholder="••••••••" disabled={isLoading}
                  className={clsx(
                    "w-full pl-9 pr-10 py-2.5 bg-slate-700/60 border rounded-lg text-white text-sm placeholder-slate-500 outline-none transition",
                    "focus:border-blue-500 focus:ring-1 focus:ring-blue-500/30",
                    fieldErrors.confirmPassword ? "border-red-500" : "border-slate-600"
                  )}
                />
                <button type="button" onClick={() => setShowConfirm((p) => !p)} className="absolute right-3 top-2.5 text-slate-500 hover:text-slate-300 transition">
                  {showConfirm ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              {fieldErrors.confirmPassword && <p className="mt-1 text-xs text-red-400">{fieldErrors.confirmPassword}</p>}
            </div>
          )}

          {/* Consentimientos (solo registro) */}
          {mode === "register" && (
            <div className="space-y-3 pt-1">
              <label className={clsx(
                "flex items-start gap-3 cursor-pointer group",
                fieldErrors.age && "text-red-400"
              )}>
                <div className="relative flex-shrink-0 mt-0.5">
                  <input
                    type="checkbox"
                    checked={consents.age}
                    onChange={(e) => {
                      setConsents((p) => ({ ...p, age: e.target.checked }));
                      setFieldErrors((p) => { const n = { ...p }; delete n.age; return n; });
                    }}
                    className="sr-only"
                  />
                  <div className={clsx(
                    "w-4 h-4 rounded border-2 flex items-center justify-center transition",
                    consents.age ? "bg-blue-600 border-blue-600" : fieldErrors.age ? "border-red-500" : "border-slate-500 group-hover:border-slate-400"
                  )}>
                    {consents.age && (
                      <svg className="w-2.5 h-2.5 text-white" viewBox="0 0 10 8" fill="none">
                        <path d="M1 4l3 3 5-6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                      </svg>
                    )}
                  </div>
                </div>
                <span className="text-sm text-slate-300 leading-tight">
                  Confirmo que soy <span className="font-semibold text-white">mayor de 18 años</span>
                </span>
              </label>
              {fieldErrors.age && <p className="text-xs text-red-400 pl-7">{fieldErrors.age}</p>}

              <label className={clsx(
                "flex items-start gap-3 cursor-pointer group",
                fieldErrors.terms && "text-red-400"
              )}>
                <div className="relative flex-shrink-0 mt-0.5">
                  <input
                    type="checkbox"
                    checked={consents.terms}
                    onChange={(e) => {
                      setConsents((p) => ({ ...p, terms: e.target.checked }));
                      setFieldErrors((p) => { const n = { ...p }; delete n.terms; return n; });
                    }}
                    className="sr-only"
                  />
                  <div className={clsx(
                    "w-4 h-4 rounded border-2 flex items-center justify-center transition",
                    consents.terms ? "bg-blue-600 border-blue-600" : fieldErrors.terms ? "border-red-500" : "border-slate-500 group-hover:border-slate-400"
                  )}>
                    {consents.terms && (
                      <svg className="w-2.5 h-2.5 text-white" viewBox="0 0 10 8" fill="none">
                        <path d="M1 4l3 3 5-6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                      </svg>
                    )}
                  </div>
                </div>
                <span className="text-sm text-slate-300 leading-tight">
                  Acepto los{" "}
                  <span className="text-blue-400 hover:text-blue-300 underline cursor-pointer">
                    términos y condiciones
                  </span>{" "}
                  y la política de privacidad
                </span>
              </label>
              {fieldErrors.terms && <p className="text-xs text-red-400 pl-7">{fieldErrors.terms}</p>}
            </div>
          )}

          <button
            type="submit"
            disabled={isLoading}
            className="w-full py-2.5 rounded-lg bg-gradient-to-r from-blue-600 to-blue-500 hover:from-blue-500 hover:to-blue-400 text-white font-semibold text-sm transition disabled:opacity-40 flex items-center justify-center gap-2 mt-2"
          >
            {isLoading ? <><Loader className="w-4 h-4 animate-spin" /> Procesando...</> : mode === "login" ? "Entrar" : "Crear cuenta"}
          </button>
        </form>
      </div>
    </div>
  );
}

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
                  {label === "días" ? days : pad(val)}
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
    desc: "Creá tu grupo, invitá amigos con un código y competí en un ranking propio.",
  },
  {
    icon: <Shield className="w-6 h-6" />,
    color: "from-green-500/20 to-emerald-500/20 border-green-500/30 text-green-400",
    title: "Cierre automático",
    desc: "Las predicciones se cierran 2 horas antes de cada partido. Sin trampas.",
  },
];

const PHASES = [
  { label: "Ronda de 32", matches: "16 partidos", dates: "3–10 Jul" },
  { label: "Octavos de final", matches: "8 partidos", dates: "13–17 Jul" },
  { label: "Cuartos de final", matches: "4 partidos", dates: "19–21 Jul" },
  { label: "Semifinales", matches: "2 partidos", dates: "24–25 Jul" },
  { label: "Final", matches: "1 partido", dates: "29 Jul" },
];

export default function LandingPage() {
  const [modal, setModal] = useState<AuthMode | null>(null);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 text-white">

      {/* ── Nav ── */}
      <nav className="sticky top-0 z-40 bg-slate-900/80 backdrop-blur-md border-b border-slate-800">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <span className="text-2xl">🏆</span>
            <span className="text-lg font-bold text-white">Prode Mundial 2026</span>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setModal("login")}
              className="px-4 py-2 rounded-lg text-slate-300 hover:text-white hover:bg-slate-700/60 text-sm font-medium transition"
            >
              Iniciar sesión
            </button>
            <button
              onClick={() => setModal("register")}
              className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-sm font-semibold transition"
            >
              Registrarse
            </button>
          </div>
        </div>
      </nav>

      {/* ── Hero ── */}
      <section className="relative overflow-hidden py-20 sm:py-28 px-4">
        {/* Fondo */}
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          {/* Franjas de césped */}
          <div className="absolute inset-0" style={{ backgroundImage: "repeating-linear-gradient(90deg, transparent, transparent 70px, rgba(0,80,0,0.07) 70px, rgba(0,80,0,0.07) 140px)" }} />
          <div className="absolute -top-32 left-1/4 w-[500px] h-[500px] bg-blue-600/10 rounded-full blur-3xl" />
          <div className="absolute top-20 right-0 w-96 h-96 bg-purple-600/10 rounded-full blur-3xl" />
          <div className="absolute bottom-0 left-0 w-72 h-72 bg-green-600/8 rounded-full blur-3xl" />
        </div>

        <div className="relative max-w-4xl mx-auto text-center">
          {/* Banderas host + pelota animada */}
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
              onClick={() => setModal("register")}
              className="flex items-center justify-center gap-2 px-8 py-3.5 rounded-xl bg-gradient-to-r from-blue-600 to-blue-500 hover:from-blue-500 hover:to-blue-400 text-white font-bold text-base transition shadow-lg shadow-blue-500/20"
            >
              Registrarse gratis
              <ChevronRight className="w-4 h-4" />
            </button>
            <button
              onClick={() => setModal("login")}
              className="flex items-center justify-center gap-2 px-8 py-3.5 rounded-xl bg-slate-700/60 hover:bg-slate-700 border border-slate-600 text-white font-semibold text-base transition"
            >
              Ya tengo cuenta
            </button>
          </div>

          <WorldCupCountdown />

          {/* Stats rápidas con count-up */}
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
            <p className="text-slate-400">Todo lo que necesitás para vivir el Mundial de otra manera</p>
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

      {/* ── Fases del torneo ── */}
      <section className="py-20 px-4 border-t border-slate-800">
        <div className="max-w-3xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-white mb-3">Fases del torneo</h2>
            <p className="text-slate-400">Predecí en cada etapa y acumulá puntos hasta la final</p>
          </div>

          {/* Grupos */}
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
            Registrate gratis, invitá a tus amigos y empezá a predecir antes de que arranque el Mundial.
          </p>
          <button
            onClick={() => setModal("register")}
            className="inline-flex items-center gap-2 px-8 py-3.5 rounded-xl bg-gradient-to-r from-blue-600 to-blue-500 hover:from-blue-500 hover:to-blue-400 text-white font-bold text-base transition shadow-lg shadow-blue-500/20"
          >
            Empezar ahora — es gratis
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </section>

      {/* ── Footer ── */}
      <footer className="border-t border-slate-800 py-8 px-4 text-center space-y-4">
        {import.meta.env.VITE_CAFECITO_USER && (
          <div className="flex flex-col items-center gap-2">
            <p className="text-slate-500 text-xs">¿Te gustó el prode? Si querés apoyar el proyecto</p>
            <a
              href={`https://cafecito.app/${import.meta.env.VITE_CAFECITO_USER}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#FF5A5A]/10 hover:bg-[#FF5A5A]/20 border border-[#FF5A5A]/30 text-[#FF8080] hover:text-[#FF5A5A] text-sm font-medium transition"
            >
              ☕ Invitame un café en Cafecito
            </a>
          </div>
        )}
        <p className="text-slate-600 text-sm">
          Prode Mundial 2026 · Proyecto personal · No oficial
        </p>
      </footer>

      {/* ── Modal ── */}
      {modal && <AuthModal initialMode={modal} onClose={() => setModal(null)} />}
    </div>
  );
}
