import { Link } from "react-router-dom";
import { ArrowLeft, MapPin, Users, Star } from "lucide-react";

// ── Datos de estadios ─────────────────────────────────────────────────────────

const stadiums = [
  // USA
  {
    name: "MetLife Stadium",
    city: "East Rutherford, NJ",
    country: "🇺🇸 USA",
    capacity: 82_500,
    surface: "Césped sintético",
    highlight: "Sede de la Gran Final",
    img: "https://upload.wikimedia.org/wikipedia/commons/thumb/2/2e/MetLife_Stadium_panorama.jpg/320px-MetLife_Stadium_panorama.jpg",
  },
  {
    name: "Rose Bowl",
    city: "Pasadena, CA",
    country: "🇺🇸 USA",
    capacity: 92_542,
    surface: "Césped natural",
    highlight: "El estadio de mayor capacidad del torneo",
    img: "",
  },
  {
    name: "AT&T Stadium",
    city: "Arlington, TX",
    country: "🇺🇸 USA",
    capacity: 80_000,
    surface: "Césped natural",
    highlight: "Techo retráctil — Dallas Cowboys",
    img: "",
  },
  {
    name: "Levi's Stadium",
    city: "Santa Clara, CA",
    country: "🇺🇸 USA",
    capacity: 68_500,
    surface: "Césped natural",
    highlight: "Área de la Bahía de San Francisco",
    img: "",
  },
  {
    name: "Hard Rock Stadium",
    city: "Miami Gardens, FL",
    country: "🇺🇸 USA",
    capacity: 65_326,
    surface: "Césped natural",
    highlight: "Sede del Super Bowl",
    img: "",
  },
  {
    name: "Lumen Field",
    city: "Seattle, WA",
    country: "🇺🇸 USA",
    capacity: 68_740,
    surface: "Césped artificial",
    highlight: "Rodeado de la ciudad y el agua",
    img: "",
  },
  {
    name: "Arrowhead Stadium",
    city: "Kansas City, MO",
    country: "🇺🇸 USA",
    capacity: 76_416,
    surface: "Césped natural",
    highlight: "Uno de los estadios más ruidosos del mundo",
    img: "",
  },
  {
    name: "Gillette Stadium",
    city: "Foxborough, MA",
    country: "🇺🇸 USA",
    capacity: 65_878,
    surface: "Césped natural",
    highlight: "Área de Boston",
    img: "",
  },
  {
    name: "NRG Stadium",
    city: "Houston, TX",
    country: "🇺🇸 USA",
    capacity: 72_220,
    surface: "Césped natural",
    highlight: "Techo retráctil — clima extremo cubierto",
    img: "",
  },
  {
    name: "Lincoln Financial Field",
    city: "Philadelphia, PA",
    country: "🇺🇸 USA",
    capacity: 69_176,
    surface: "Césped natural",
    highlight: "Ciudad del nacimiento de EE.UU.",
    img: "",
  },
  // México
  {
    name: "Estadio Azteca",
    city: "Ciudad de México",
    country: "🇲🇽 México",
    capacity: 87_523,
    surface: "Césped natural",
    highlight: "Tercer estadio más grande del mundo · Partido inaugural",
    img: "",
  },
  {
    name: "Estadio Akron",
    city: "Guadalajara",
    country: "🇲🇽 México",
    capacity: 49_850,
    surface: "Césped natural",
    highlight: "Sede de Chivas · Diseño único en espiral",
    img: "",
  },
  {
    name: "Estadio BBVA",
    city: "Monterrey",
    country: "🇲🇽 México",
    capacity: 53_500,
    surface: "Césped natural",
    highlight: "Rodeado de la Sierra Madre Oriental",
    img: "",
  },
  // Canadá
  {
    name: "BMO Field",
    city: "Toronto",
    country: "🇨🇦 Canadá",
    capacity: 45_736,
    surface: "Césped natural",
    highlight: "A orillas del lago Ontario",
    img: "",
  },
  {
    name: "BC Place",
    city: "Vancouver",
    country: "🇨🇦 Canadá",
    capacity: 54_500,
    surface: "Césped artificial",
    highlight: "Techo retráctil · Vista a las montañas",
    img: "",
  },
];

// ── Sistema de puntos ─────────────────────────────────────────────────────────

const scoring = [
  {
    pts: 10,
    color: "from-green-500 to-emerald-600",
    label: "Resultado exacto",
    example: "Predijiste 2-1 · Resultado 2-1",
  },
  {
    pts: 5,
    color: "from-blue-500 to-cyan-600",
    label: "Ganador o empate correcto",
    example: "Predijiste 3-1 · Resultado 2-0 (ganó el mismo equipo)",
  },
  {
    pts: 2,
    color: "from-yellow-500 to-orange-500",
    label: "Diferencia de goles cercana",
    example: "Predijiste 2-0 · Resultado 3-0 (diferencia ±1 gol)",
  },
  {
    pts: 0,
    color: "from-red-500 to-rose-600",
    label: "Predicción incorrecta",
    example: "Predijiste 2-1 · Resultado 0-1",
  },
];

const rules = [
  { icon: "📅", text: "Las predicciones cierran 2 horas antes del inicio de cada partido." },
  { icon: "✏️", text: "Podés modificar tu predicción cuantas veces quieras mientras esté abierta." },
  { icon: "⚽", text: "Solo podés hacer una predicción por partido." },
  { icon: "📊", text: "Los puntos se calculan automáticamente al cargar el resultado del partido." },
  { icon: "🏆", text: "El ranking global se actualiza en tiempo real con cada resultado." },
  { icon: "🔒", text: "No se pueden predecir ni modificar partidos ya comenzados o terminados." },
];

// ── Componente principal ──────────────────────────────────────────────────────

export default function InfoPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
      {/* Header */}
      <header className="bg-slate-800/50 backdrop-blur-md border-b border-slate-700 sticky top-0 z-40">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex items-center gap-4">
          <Link
            to="/dashboard"
            className="flex items-center gap-2 text-slate-400 hover:text-white transition text-sm font-medium"
          >
            <ArrowLeft className="w-4 h-4" />
            Volver al fixture
          </Link>
          <div className="w-px h-5 bg-slate-700" />
          <div className="flex items-center gap-2">
            <span className="text-xl">🏟️</span>
            <h1 className="text-lg font-bold text-white">Información del torneo</h1>
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-12">

        {/* ── Cómo jugar ───────────────────────────────────────────────── */}
        <section>
          <SectionTitle emoji="🎮" title="Cómo jugar" />
          <p className="text-slate-400 mb-6 text-sm leading-relaxed">
            Predecí el marcador exacto de cada partido antes del cierre de apuestas.
            Cuanto más preciso sea tu resultado, más puntos acumulás en el ranking global.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {scoring.map((s) => (
              <div key={s.pts} className={`bg-gradient-to-br ${s.color} p-0.5 rounded-xl`}>
                <div className="bg-slate-800/90 rounded-xl p-5 h-full">
                  <div className="flex items-center gap-3 mb-2">
                    <span className="text-3xl font-black text-white">{s.pts}</span>
                    <span className="text-sm font-semibold text-slate-200 uppercase tracking-wide">pts</span>
                  </div>
                  <p className="font-semibold text-white text-sm mb-1">{s.label}</p>
                  <p className="text-slate-400 text-xs">{s.example}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* ── Reglas ───────────────────────────────────────────────────── */}
        <section>
          <SectionTitle emoji="📋" title="Reglas" />
          <div className="bg-slate-800/50 border border-slate-700 rounded-xl divide-y divide-slate-700">
            {rules.map((rule, i) => (
              <div key={i} className="flex items-start gap-4 px-5 py-4">
                <span className="text-xl leading-none mt-0.5">{rule.icon}</span>
                <p className="text-slate-300 text-sm leading-relaxed">{rule.text}</p>
              </div>
            ))}
          </div>
        </section>

        {/* ── Estadios ─────────────────────────────────────────────────── */}
        <section>
          <SectionTitle emoji="🏟️" title="Estadios" />
          <p className="text-slate-400 mb-6 text-sm">
            Copa Mundial FIFA 2026 — 15 sedes en 3 países.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {stadiums.map((s) => (
              <div
                key={s.name}
                className="bg-slate-800/50 border border-slate-700 rounded-xl p-4 hover:bg-slate-800/80 transition"
              >
                {s.highlight?.includes("Final") && (
                  <div className="flex items-center gap-1.5 mb-3">
                    <Star className="w-4 h-4 text-yellow-400 fill-yellow-400" />
                    <span className="text-xs font-bold text-yellow-400 uppercase tracking-wide">Sede de la Final</span>
                  </div>
                )}
                <h3 className="font-bold text-white text-sm leading-tight mb-1">{s.name}</h3>
                <div className="flex items-center gap-1.5 mb-3">
                  <MapPin className="w-3.5 h-3.5 text-slate-500 flex-shrink-0" />
                  <span className="text-xs text-slate-400">{s.city} · {s.country}</span>
                </div>
                <div className="flex items-center gap-1.5 mb-2">
                  <Users className="w-3.5 h-3.5 text-slate-500 flex-shrink-0" />
                  <span className="text-xs text-slate-400">{s.capacity.toLocaleString()} espectadores</span>
                </div>
                {s.highlight && (
                  <p className="text-xs text-blue-400 mt-2 leading-relaxed">{s.highlight}</p>
                )}
              </div>
            ))}
          </div>
        </section>

        {/* ── Fases del torneo ─────────────────────────────────────────── */}
        <section>
          <SectionTitle emoji="📅" title="Fases del torneo" />
          <div className="bg-slate-800/50 border border-slate-700 rounded-xl overflow-hidden">
            {[
              { phase: "Fase de Grupos", dates: "11 Jun – 2 Jul 2026", teams: "48 equipos · 12 grupos · 72 partidos" },
              { phase: "Ronda de 32", dates: "4 – 10 Jul 2026", teams: "32 equipos" },
              { phase: "Ronda de 16", dates: "13 – 16 Jul 2026", teams: "16 equipos" },
              { phase: "Cuartos de Final", dates: "18 – 19 Jul 2026", teams: "8 equipos" },
              { phase: "Semifinales", dates: "22 – 23 Jul 2026", teams: "4 equipos" },
              { phase: "Final", dates: "26 Jul 2026", teams: "MetLife Stadium, New Jersey 🏆" },
            ].map((f, i) => (
              <div key={i} className="flex items-center justify-between px-5 py-3.5 border-b border-slate-700 last:border-0">
                <div>
                  <p className="text-sm font-semibold text-white">{f.phase}</p>
                  <p className="text-xs text-slate-500">{f.teams}</p>
                </div>
                <span className="text-xs text-blue-400 font-medium text-right">{f.dates}</span>
              </div>
            ))}
          </div>
        </section>

      </main>
    </div>
  );
}

function SectionTitle({ emoji, title }: { emoji: string; title: string }) {
  return (
    <div className="flex items-center gap-3 mb-5">
      <span className="text-2xl">{emoji}</span>
      <h2 className="text-xl font-bold text-white">{title}</h2>
    </div>
  );
}
