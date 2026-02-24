type Match = {
  id: string;
  league: string;
  homeTeam: string;
  awayTeam: string;
  startTime: string;
  status: string;
  insight?: string;
  quickInsight?: string;
};

export function MatchCard({ match, highlight = false }: { match: Match; highlight?: boolean }) {
  const start = new Date(match.startTime).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  return (
    <article className={`match-card ${highlight ? "highlight" : ""}`}>
      <p className="league">{match.league} · {match.status.toUpperCase()}</p>
      <h3>{match.homeTeam} vs {match.awayTeam}</h3>
      <p className="meta">Starts: {start}</p>
      <p>{match.insight || match.quickInsight}</p>
    </article>
  );
}
