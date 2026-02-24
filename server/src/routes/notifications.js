import express from "express";
import { v4 as uuidv4 } from "uuid";
import { addNotification, getNotifications, getUserById } from "../db/store.js";
import { getMatches } from "../services/sportsDataProvider.js";

const router = express.Router();

router.post("/subscribe", async (req, res) => {
  const { userId, types = ["match_start", "favorite_team", "big_match"] } = req.body || {};
  const user = getUserById(userId);
  if (!user) return res.status(404).json({ error: "User not found." });

  const upcoming = await getMatches({ status: "upcoming" });
  const favoriteAlerts = upcoming
    .filter((m) => m.homeTeam === user.favorite_team || m.awayTeam === user.favorite_team)
    .slice(0, 2)
    .map((m) => ({
      id: uuidv4(),
      userId,
      type: "favorite_team",
      message: `${user.favorite_team} plays ${m.awayTeam === user.favorite_team ? m.homeTeam : m.awayTeam} at ${new Date(m.startTime).toLocaleTimeString()}`,
      createdAt: new Date().toISOString()
    }));

  const bigMatch = upcoming[0]
    ? {
        id: uuidv4(),
        userId,
        type: "big_match",
        message: `Big match reminder: ${upcoming[0].homeTeam} vs ${upcoming[0].awayTeam} starts soon.`,
        createdAt: new Date().toISOString()
      }
    : null;

  const created = [];
  favoriteAlerts.forEach((n) => created.push(addNotification(n)));
  if (bigMatch && types.includes("big_match")) created.push(addNotification(bigMatch));

  return res.status(201).json({ subscribed: true, notifications: created });
});

router.get("/:userId", (req, res) => {
  const data = getNotifications(req.params.userId);
  return res.json(data);
});

export default router;
