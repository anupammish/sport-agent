const SPORT_MAP = {
  soccer: "Soccer",
  basketball: "Basketball",
  cricket: "Cricket",
  tennis: "Tennis"
};

const LIVE_CACHE = new Map();
const CACHE_TTL_MS = 60 * 1000;

function toStatus(strTimestamp) {
  const start = new Date(strTimestamp).getTime();
  if (Number.isNaN(start)) return "upcoming";
  const now = Date.now();
  if (start <= now && now <= start + 2 * 60 * 60 * 1000) return "live";
  return "upcoming";
}

function hashScore(input) {
  let h = 0;
  for (let i = 0; i < input.length; i += 1) h = (h << 5) - h + input.charCodeAt(i);
  return Math.abs(h);
}

function buildSyntheticPrediction(homeTeam, awayTeam) {
  const bias = hashScore(`${homeTeam}-${awayTeam}`) % 100;
  if (bias < 33) return { pick: awayTeam, confidence: "Risky", reason: "Upset value based on matchup profile." };
  if (bias < 66) return { pick: homeTeam, confidence: "Medium", reason: "Home edge and stable recent momentum." };
  return { pick: homeTeam, confidence: "High", reason: "Strong quality gap and game-state control." };
}

function normalizeEvent(event, sportKey) {
  const homeTeam = event.strHomeTeam || "Home";
  const awayTeam = event.strAwayTeam || "Away";
  return {
    id: event.idEvent,
    sport: sportKey,
    league: event.strLeague || "League",
    homeTeam,
    awayTeam,
    startTime: event.strTimestamp || new Date(Date.now() + 60 * 60 * 1000).toISOString(),
    status: toStatus(event.strTimestamp),
    trendingScore: 70 + (hashScore(event.idEvent || `${homeTeam}${awayTeam}`) % 30),
    quickInsight: `${homeTeam} vs ${awayTeam} looks tight on current form and matchup style.`,
    prediction: buildSyntheticPrediction(homeTeam, awayTeam)
  };
}

export async function getLiveMatchesFromTheSportsDB({ sport } = {}) {
  const apiKey = process.env.THESPORTSDB_API_KEY;
  if (!apiKey) {
    throw new Error("THESPORTSDB_API_KEY is required for live provider.");
  }

  const sportEntries = sport ? [[sport, SPORT_MAP[sport] || "Soccer"]] : Object.entries(SPORT_MAP);
  const date = new Date().toISOString().slice(0, 10);
  const all = [];

  for (const [sportKey, sportName] of sportEntries) {
    const cacheKey = `${sportKey}:${date}`;
    const cached = LIVE_CACHE.get(cacheKey);
    if (cached && Date.now() - cached.fetchedAt < CACHE_TTL_MS) {
      all.push(...cached.events);
      continue;
    }

    const url = `https://www.thesportsdb.com/api/v1/json/${apiKey}/eventsday.php?d=${date}&s=${encodeURIComponent(sportName)}`;
    const res = await fetch(url);
    if (!res.ok) continue;
    const data = await res.json();
    const events = Array.isArray(data?.events) ? data.events : [];
    const normalized = events.map((event) => normalizeEvent(event, sportKey));
    LIVE_CACHE.set(cacheKey, { events: normalized, fetchedAt: Date.now() });
    all.push(...normalized);
  }

  return all;
}

export function getSupportedSports() {
  return Object.keys(SPORT_MAP);
}

export function clearLiveCache() {
  LIVE_CACHE.clear();
}
