import express from "express";
import { v4 as uuidv4 } from "uuid";
import { createUser, getUserById, updateUser } from "../db/store.js";

const router = express.Router();

router.post("/", (req, res) => {
  const { favorite_sport, favorite_team, experience_level } = req.body || {};
  const allowedLevels = new Set(["Casual", "Regular", "Advanced"]);
  if (!favorite_sport || !favorite_team || !experience_level) {
    return res.status(400).json({ error: "favorite_sport, favorite_team, and experience_level are required." });
  }
  if (!allowedLevels.has(experience_level)) {
    return res.status(400).json({ error: "experience_level must be Casual, Regular, or Advanced." });
  }

  const user = {
    id: uuidv4(),
    favorite_sport,
    favorite_team,
    experience_level,
    createdAt: new Date().toISOString()
  };

  createUser(user);
  return res.status(201).json(user);
});

router.get("/:id", (req, res) => {
  const user = getUserById(req.params.id);
  if (!user) return res.status(404).json({ error: "User not found." });
  return res.json(user);
});

router.patch("/:id", (req, res) => {
  const updated = updateUser(req.params.id, req.body || {});
  if (!updated) return res.status(404).json({ error: "User not found." });
  return res.json(updated);
});

export default router;
