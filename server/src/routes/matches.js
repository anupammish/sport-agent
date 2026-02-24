import express from "express";
import { getMatches, getTrendingGames, getBestMatchOfDay, getProviderMode } from "../services/sportsDataProvider.js";
import { rankMatchesForUser, buildQuickInsight } from "../services/personalization.js";
import { getUserById } from "../db/store.js";

const router = express.Router();

router.get("/today", async (req, res) => {
  const sport = req.query.sport ? String(req.query.sport) : undefined;
  const limit = Number(req.query.limit || 10);
  const refresh = String(req.query.refresh || "false") === "true";
  const data = await getMatches({ sport, forceRefresh: refresh });
  const filtered = data.filter((m) => m.status === "upcoming" || m.status === "live");
  return res.json(filtered.slice(0, limit));
});

router.get("/trending", async (req, res) => {
  const limit = Number(req.query.limit || 3);
  const data = await getTrendingGames(limit);
  return res.json(data);
});

router.get("/source", (_req, res) => {
  return res.json({
    provider: getProviderMode()
  });
});

router.get("/dashboard/:userId", async (req, res) => {
  const user = getUserById(req.params.userId);
  if (!user) return res.status(404).json({ error: "User not found." });

  const all = await getMatches({});
  const recommended = rankMatchesForUser(all, user).slice(0, 5).map((m) => ({
    ...m,
    insight: buildQuickInsight(m, user)
  }));

  const bestMatch = await getBestMatchOfDay(user);
  const liveOrUpcoming = all.filter((m) => m.status === "live" || m.status === "upcoming").slice(0, 6);

  return res.json({
    user,
    bestMatch,
    recommendations: recommended,
    liveUpcoming: liveOrUpcoming
  });
});

export default router;
