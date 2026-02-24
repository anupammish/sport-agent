import express from "express";
import { v4 as uuidv4 } from "uuid";
import { addChatMessage, getChatHistory, getUserById } from "../db/store.js";
import { getMatches } from "../services/sportsDataProvider.js";
import { rankMatchesForUser } from "../services/personalization.js";
import { buildAgentResponse, getSmartFollowups, SPORTS_COMPANION_SYSTEM_PROMPT } from "../services/agent.js";
import { generateLLMReply } from "../services/llmAgent.js";

const router = express.Router();

router.post("/", async (req, res) => {
  const { userId, user_query } = req.body || {};
  if (!userId || !user_query) {
    return res.status(400).json({ error: "userId and user_query are required." });
  }

  const user = getUserById(userId);
  if (!user) return res.status(404).json({ error: "User not found." });

  const matchData = rankMatchesForUser(await getMatches({}), user);

  const agentInput = {
    user_query,
    favorite_sport: user.favorite_sport,
    favorite_team: user.favorite_team,
    experience_level: user.experience_level,
    match_data: matchData
  };

  const llmReply = await generateLLMReply(agentInput);
  const reply = llmReply || buildAgentResponse(agentInput);
  const followups = getSmartFollowups(user_query);

  addChatMessage({
    id: uuidv4(),
    userId,
    role: "user",
    content: user_query,
    createdAt: new Date().toISOString()
  });

  const assistant = addChatMessage({
    id: uuidv4(),
    userId,
    role: "assistant",
    content: reply,
    createdAt: new Date().toISOString()
  });

  return res.json({
    system_prompt: SPORTS_COMPANION_SYSTEM_PROMPT,
    reply: assistant.content,
    followups,
    context_used: {
      favorite_sport: user.favorite_sport,
      favorite_team: user.favorite_team,
      experience_level: user.experience_level,
      match_count: matchData.length
    }
  });
});

router.get("/:userId", (req, res) => {
  const messages = getChatHistory(req.params.userId, Number(req.query.limit || 30));
  return res.json(messages);
});

export default router;
