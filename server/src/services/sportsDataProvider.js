import { matches, teams } from "../data/mockData.js";
import { clearLiveCache, getLiveMatchesFromTheSportsDB, getSupportedSports } from "./liveSportsProvider.js";

const provider = process.env.SPORTS_DATA_PROVIDER || "mock";

async function baseMatches({ sport, forceRefresh = false } = {}) {
  if (provider === "thesportsdb") {
    try {
      if (forceRefresh) clearLiveCache();
      const live = await getLiveMatchesFromTheSportsDB({ sport });
      if (live.length > 0) return live;
    } catch {
      return [...matches];
    }
  }

  let result = [...matches];
  if (sport) {
    result = result.filter((m) => m.sport.toLowerCase() === sport.toLowerCase());
  }
  return result;
}

export async function getMatches({ sport, status, forceRefresh = false } = {}) {
  let result = await baseMatches({ sport, forceRefresh });

  if (status) {
    result = result.filter((m) => m.status === status);
  }

  return result.sort((a, b) => b.trendingScore - a.trendingScore);
}

export async function getTrendingGames(limit = 3) {
  const all = await baseMatches({});
  const sorted = [...all].sort((a, b) => b.trendingScore - a.trendingScore);
  return sorted.slice(0, limit);
}

export async function getBestMatchOfDay(preferences) {
  const all = await getMatches({});

  const withScore = all.map((m) => {
    let score = m.trendingScore;
    if (preferences?.favorite_sport && m.sport === preferences.favorite_sport) score += 20;
    if (preferences?.favorite_team && (m.homeTeam === preferences.favorite_team || m.awayTeam === preferences.favorite_team)) {
      score += 25;
    }
    if (m.status === "live") score += 15;
    return { ...m, personalizationScore: score };
  });

  withScore.sort((a, b) => b.personalizationScore - a.personalizationScore);
  return withScore[0] ?? null;
}

export function getCatalog() {
  if (provider === "thesportsdb") {
    const sports = getSupportedSports();
    return {
      sports,
      teamsBySport: teams
    };
  }

  return {
    sports: Object.keys(teams),
    teamsBySport: teams
  };
}

export function getProviderMode() {
  return provider;
}
