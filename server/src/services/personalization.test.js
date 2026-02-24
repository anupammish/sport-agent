import test from "node:test";
import assert from "node:assert/strict";
import { rankMatchesForUser } from "./personalization.js";

const baseMatches = [
  { id: "a", sport: "soccer", homeTeam: "Arsenal", awayTeam: "Chelsea", status: "upcoming", trendingScore: 90 },
  { id: "b", sport: "basketball", homeTeam: "Lakers", awayTeam: "Heat", status: "live", trendingScore: 92 }
];

const user = {
  favorite_sport: "soccer",
  favorite_team: "Arsenal",
  experience_level: "Advanced"
};

test("favorite team match ranks first", () => {
  const ranked = rankMatchesForUser(baseMatches, user);
  assert.equal(ranked[0].id, "a");
});
