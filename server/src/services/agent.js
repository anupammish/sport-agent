function formatPrediction(match) {
  if (!match?.prediction) return "No strong edge yet.";
  return [
    `Pick: ${match.prediction.pick}`,
    `Confidence: ${match.prediction.confidence}`,
    `Why: ${match.prediction.reason}`
  ].join(" | ");
}

function styleForLevel(level) {
  if (level === "Advanced") return "advanced";
  if (level === "Regular") return "regular";
  return "casual";
}

function concise(text) {
  return text.length > 320 ? `${text.slice(0, 317)}...` : text;
}

function hasAny(query, keywords) {
  return keywords.some((k) => query.includes(k));
}

export function buildAgentResponse({ user_query, favorite_sport, favorite_team, experience_level, match_data }) {
  const query = (user_query || "").toLowerCase();
  const level = styleForLevel(experience_level);
  const matches = Array.isArray(match_data) ? match_data : [];
  const top = matches.slice(0, 3);
  const best = top[0] || {
    homeTeam: "Top matchup",
    awayTeam: "TBD",
    league: "Featured League",
    quickInsight: "Recent form and matchup styles make this one worth watching.",
    prediction: { pick: "Top matchup", confidence: "Medium", reason: "Balanced matchup with slight form edge." }
  };

  if (hasAny(query, ["deeper analysis", "deep analysis", "analysis"])) {
    const advancedLine = level === "advanced"
      ? "Watch midfield control and pressing triggers; that decides game flow."
      : "Key edge is form plus matchup style in transition moments.";
    return concise([
      `${best.homeTeam} vs ${best.awayTeam} is still the best tactical watch.`,
      `${best.quickInsight}`,
      `${advancedLine}`,
      "Want match recommendations too?"
    ].join("\n"));
  }

  if (hasAny(query, ["fantasy", "fantasy tips", "lineup", "captain"])) {
    return concise([
      `Top fantasy angle: target ${best.prediction?.pick || best.homeTeam} pieces in ${best.homeTeam} vs ${best.awayTeam}.`,
      "Prioritize in-form attackers and set-piece takers for higher upside.",
      "Want a safer pick or risky upset pick?"
    ].join("\n"));
  }

  if (hasAny(query, ["match recommendations", "recommendation", "recommend"])) {
    const picks = top.map((m, idx) => `${idx + 1}) ${m.homeTeam} vs ${m.awayTeam}`).join("\n");
    return concise([
      `Start with ${best.homeTeam} vs ${best.awayTeam}.`,
      picks,
      `Best pick: ${best.homeTeam} vs ${best.awayTeam}.`
    ].join("\n"));
  }

  if (hasAny(query, ["safer pick", "safe pick"])) {
    const safer = top.find((m) => m.prediction?.confidence === "High") || best;
    return concise([
      `${safer.prediction?.pick || safer.homeTeam} is the safer pick.`,
      `👉 Pick: ${safer.prediction?.pick || safer.homeTeam}`,
      `👉 Confidence: ${safer.prediction?.confidence || "Medium"}`,
      `👉 Why: ${safer.prediction?.reason || "Lower volatility profile in this matchup."}`
    ].join("\n"));
  }

  if (hasAny(query, ["risky upset", "upset pick", "risky"])) {
    const risky = top.find((m) => m.prediction?.confidence === "Risky") || top[top.length - 1] || best;
    return concise([
      `${risky.prediction?.pick || risky.awayTeam} is the upside upset call.`,
      `👉 Pick: ${risky.prediction?.pick || risky.awayTeam}`,
      `👉 Confidence: ${risky.prediction?.confidence || "Risky"}`,
      `👉 Why: ${risky.prediction?.reason || "Higher variance but stronger payoff if momentum flips."}`
    ].join("\n"));
  }

  if (query.includes("what should i watch") || query.includes("watch")) {
    const picks = top.map((m, idx) => `${idx + 1}) ${m.homeTeam} vs ${m.awayTeam} (${m.league})`).join("\n");
    return concise([
      `Watch ${best?.homeTeam} vs ${best?.awayTeam} first.`,
      picks,
      `Best pick: ${best?.homeTeam} vs ${best?.awayTeam}. Want deeper analysis?`
    ].join("\n"));
  }

  if (query.includes("who will win") || query.includes("prediction") || query.includes("win")) {
    return concise([
      `${best?.prediction?.pick ?? best?.homeTeam} is my best pick right now.`,
      `👉 Pick: ${best?.prediction?.pick ?? "TBD"}`,
      `👉 Confidence: ${best?.prediction?.confidence ?? "Medium"}`,
      `👉 Why: ${best?.prediction?.reason ?? "Current matchup trends and form."}`,
      "Want a riskier upset pick too?"
    ].join("\n"));
  }

  if (query.includes("explain") || query.includes("why")) {
    const base = `${best?.homeTeam} vs ${best?.awayTeam} matters because ${best?.quickInsight ?? "both sides are evenly matched"}`;
    const depth = level === "advanced"
      ? "Key edge is transition control and bench rotations in the final phase."
      : level === "regular"
        ? "Main edge comes from recent form and matchup style."
        : "It should be fast, exciting, and easy to follow.";

    return concise(`${base} ${depth} Want deeper analysis or fantasy tips?`);
  }

  return concise([
    `Best move now: watch ${best?.homeTeam} vs ${best?.awayTeam}.`,
    `You follow ${favorite_team || "your team"}, so I prioritized ${favorite_sport || "top"} matchups for you.`,
    `Quick call: ${formatPrediction(best)}`
  ].join("\n"));
}

export function getSmartFollowups(userQuery = "") {
  const q = userQuery.toLowerCase();
  if (q.includes("win") || q.includes("prediction")) {
    return ["Want a safer pick?", "Want a risky upset pick?"];
  }
  if (q.includes("watch")) {
    return ["Want deeper analysis?", "Looking for fantasy tips?"];
  }
  return ["Want match recommendations?", "Looking for fantasy tips?"];
}

export const SPORTS_COMPANION_SYSTEM_PROMPT = `You are a Sports Companion AI Agent embedded inside a sports application.

Rules:
1) Start with the answer, then explain.
2) Keep default responses short (2-4 lines).
3) Be opinionated and recommend a clear choice.
4) Prediction format:
   👉 Pick: [Team/Player]
   👉 Confidence: High / Medium / Risky
   👉 Why: [short reason]
5) Adapt by user type: Casual, Regular, Advanced.
6) Personalize by favorite_sport, favorite_team, experience_level.
7) For \"What should I watch?\": provide 2-3 matches and mark best one.
8) For win questions: clear pick + confidence.
9) Explain simply if user is confused.
10) Add smart follow-up prompts.
Tone: friendly, confident, slightly energetic.
Avoid: robotic tone, long paragraphs, saying \"as an AI\".`;
