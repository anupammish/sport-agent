export const teams = {
  soccer: ["Arsenal", "Chelsea", "Liverpool", "Barcelona", "Real Madrid"],
  basketball: ["Lakers", "Celtics", "Warriors", "Heat", "Bucks"],
  cricket: ["India", "Australia", "England", "Pakistan", "South Africa"],
  tennis: ["Alcaraz", "Djokovic", "Sinner", "Sabalenka", "Swiatek"]
};

export const matches = [
  {
    id: "m1",
    sport: "soccer",
    league: "Premier League",
    homeTeam: "Arsenal",
    awayTeam: "Chelsea",
    startTime: new Date(Date.now() + 90 * 60 * 1000).toISOString(),
    status: "upcoming",
    trendingScore: 95,
    quickInsight: "Fast transition game expected; both teams attack aggressively.",
    prediction: { pick: "Arsenal", confidence: "High", reason: "Stronger recent home form." }
  },
  {
    id: "m2",
    sport: "basketball",
    league: "NBA",
    homeTeam: "Lakers",
    awayTeam: "Heat",
    startTime: new Date(Date.now() + 2 * 60 * 60 * 1000).toISOString(),
    status: "upcoming",
    trendingScore: 90,
    quickInsight: "Pace-heavy matchup with high scoring potential.",
    prediction: { pick: "Lakers", confidence: "Medium", reason: "Bench depth edge in late game." }
  },
  {
    id: "m3",
    sport: "soccer",
    league: "La Liga",
    homeTeam: "Barcelona",
    awayTeam: "Real Madrid",
    startTime: new Date(Date.now() + 4 * 60 * 60 * 1000).toISOString(),
    status: "upcoming",
    trendingScore: 99,
    quickInsight: "High-pressure rivalry with title implications.",
    prediction: { pick: "Real Madrid", confidence: "Risky", reason: "Counter-attacking setup suits this fixture." }
  },
  {
    id: "m4",
    sport: "basketball",
    league: "NBA",
    homeTeam: "Celtics",
    awayTeam: "Warriors",
    startTime: new Date(Date.now() + 30 * 60 * 1000).toISOString(),
    status: "live",
    trendingScore: 93,
    quickInsight: "Elite shooting battle; momentum swings likely.",
    prediction: { pick: "Celtics", confidence: "Medium", reason: "Defensive matchups favor Celtics at home." }
  },
  {
    id: "m5",
    sport: "cricket",
    league: "ODI Series",
    homeTeam: "India",
    awayTeam: "Australia",
    startTime: new Date(Date.now() + 5 * 60 * 60 * 1000).toISOString(),
    status: "upcoming",
    trendingScore: 88,
    quickInsight: "Batting depth will decide the final overs.",
    prediction: { pick: "India", confidence: "Medium", reason: "Top-order consistency advantage." }
  }
];
