import axios from "axios";

const API_HOST = "v3.football.api-sports.io";
// FIFA World Cup en API-Football usa league=1
const WORLD_CUP_LEAGUE_ID = 1;
const WORLD_CUP_SEASON = 2026;

// Mapeo de nombres en inglés (API) → español (nuestra BD)
const TEAM_NAME_MAP: Record<string, string> = {
  "United States": "USA",
  "Brazil": "Brasil",
  "France": "Francia",
  "Germany": "Alemania",
  "Spain": "España",
  "Netherlands": "Países Bajos",
  "Mexico": "México",
  "Canada": "Canadá",
  "Morocco": "Marruecos",
  "South Korea": "Corea del Sur",
  "Czech Republic": "República Checa",
  "Czechia": "República Checa",
  "Cape Verde": "Cabo Verde",
  "Ivory Coast": "Costa de Marfil",
  "New Zealand": "Nueva Zelanda",
  "Saudi Arabia": "Arabia Saudita",
  "Tunisia": "Túnez",
  "Algeria": "Argelia",
  "Australia": "Australia",
  "Croatia": "Croacia",
  "Japan": "Japón",
  "England": "Inglaterra",
  "Italy": "Italia",
  "Belgium": "Bélgica",
  "Poland": "Polonia",
  "Serbia": "Serbia",
  "Ukraine": "Ucrania",
  "Austria": "Austria",
  "Egypt": "Egipto",
  "South Africa": "Sudáfrica",
  "Panama": "Panamá",
  "Venezuela": "Venezuela",
  "Ecuador": "Ecuador",
  "Uruguay": "Uruguay",
  "Colombia": "Colombia",
  "Argentina": "Argentina",
  "Turkey": "Turquía",
  "Albania": "Albania",
  "Nigeria": "Nigeria",
  "Cameroon": "Camerún",
  "Iraq": "Iraq",
  "Qatar": "Qatar",
  "Iran": "Irán",
  "Uzbekistan": "Uzbekistán",
  "Scotland": "Escocia",
  "Indonesia": "Indonesia",
  "Honduras": "Honduras",
  "Jamaica": "Jamaica",
  "Guatemala": "Guatemala",
  "Senegal": "Senegal",
};

export function normalizeTeamName(apiName: string): string {
  return TEAM_NAME_MAP[apiName] ?? apiName;
}

export interface ApiFixture {
  fixtureId: number;
  date: string;
  status: string; // 'FT' | 'AET' | 'PEN' | 'NS' | ...
  round: string;
  homeTeam: string;
  awayTeam: string;
  homeGoals: number | null;
  awayGoals: number | null;
}

// Mapeo de nombre de ronda en API-Football → phase en nuestra BD
export const ROUND_TO_PHASE: Record<string, string> = {
  "Round of 32":    "round32",
  "Round of 16":    "round16",
  "Quarter-finals": "quarterfinals",
  "Semi-finals":    "semifinals",
  "3rd Place Final":"third_place",
  "Final":          "final",
};

const FINISHED = new Set(["FT", "AET", "PEN"]);

export function isConfigured(): boolean {
  return !!process.env.APISPORTS_KEY;
}

export function isFinished(status: string): boolean {
  return FINISHED.has(status);
}

export async function fetchWorldCupFixtures(): Promise<ApiFixture[]> {
  const key = process.env.APISPORTS_KEY;
  if (!key) throw new Error("APISPORTS_KEY no configurada en el servidor");

  const { data } = await axios.get(`https://${API_HOST}/fixtures`, {
    params: { league: WORLD_CUP_LEAGUE_ID, season: WORLD_CUP_SEASON },
    headers: { "x-apisports-key": key },
    timeout: 15_000,
  });

  if (data.errors && Object.keys(data.errors).length > 0) {
    throw new Error(`API-Football: ${JSON.stringify(data.errors)}`);
  }

  return (data.response as any[]).map((item) => ({
    fixtureId: item.fixture.id,
    date: item.fixture.date,
    status: item.fixture.status.short,
    round: item.league.round ?? "",
    homeTeam: normalizeTeamName(item.teams.home.name),
    awayTeam: normalizeTeamName(item.teams.away.name),
    homeGoals: item.goals.home,
    awayGoals: item.goals.away,
  }));
}
