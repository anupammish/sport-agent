export function rankMatchesForUser(matches, user) {
  if (!user) return matches;

  const levelWeight = {
    Casual: 5,
    Regular: 10,
    Advanced: 15
  };

  return [...matches]
    .map((m) => {
      let score = m.trendingScore;

      if (user.favorite_sport && m.sport === user.favorite_sport) score += 22;
      if (user.favorite_team && (m.homeTeam === user.favorite_team || m.awayTeam === user.favorite_team)) score += 30;
      if (m.status === "live") score += 12;
      score += levelWeight[user.experience_level] ?? 0;

      return { ...m, recommendationScore: score };
    })
    .sort((a, b) => b.recommendationScore - a.recommendationScore);
}

export function buildQuickInsight(match, user) {
  const tone = {
    Casual: "Fun pick",
    Regular: "Smart watch",
    Advanced: "Tactical angle"
  };

  return `${tone[user?.experience_level] ?? "Top match"}: ${match.quickInsight}`;
}
