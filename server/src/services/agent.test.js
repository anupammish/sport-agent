import test from "node:test";
import assert from "node:assert/strict";
import { buildAgentResponse, getSmartFollowups } from "./agent.js";

const context = {
  favorite_sport: "soccer",
  favorite_team: "Arsenal",
  experience_level: "Regular",
  match_data: [
    {
      homeTeam: "Arsenal",
      awayTeam: "Chelsea",
      league: "Premier League",
      quickInsight: "Both teams press high.",
      prediction: { pick: "Arsenal", confidence: "High", reason: "Home control." }
    },
    {
      homeTeam: "Lakers",
      awayTeam: "Heat",
      league: "NBA",
      prediction: { pick: "Lakers", confidence: "Medium", reason: "Depth." }
    }
  ]
};

test("buildAgentResponse returns watch recommendations", () => {
  const out = buildAgentResponse({ ...context, user_query: "What should I watch?" });
  assert.match(out, /Watch Arsenal vs Chelsea first\./);
  assert.match(out, /Best pick:/);
});

test("buildAgentResponse returns structured pick for win query", () => {
  const out = buildAgentResponse({ ...context, user_query: "Who will win?" });
  assert.match(out, /👉 Pick:/);
  assert.match(out, /👉 Confidence:/);
  assert.match(out, /👉 Why:/);
});

test("getSmartFollowups returns prediction-specific prompts", () => {
  const prompts = getSmartFollowups("Give me a prediction");
  assert.equal(prompts.length, 2);
  assert.match(prompts[0], /safer pick/i);
});

test("deeper analysis follow-up returns tactical response", () => {
  const out = buildAgentResponse({ ...context, user_query: "Want deeper analysis?" });
  assert.match(out, /best tactical watch/i);
});

test("match recommendations follow-up returns multiple picks", () => {
  const out = buildAgentResponse({ ...context, user_query: "Want match recommendations?" });
  assert.match(out, /Start with Arsenal vs Chelsea/i);
  assert.match(out, /2\)/);
});
