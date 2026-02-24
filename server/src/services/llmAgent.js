import { SPORTS_COMPANION_SYSTEM_PROMPT } from "./agent.js";

function buildUserMessage(agentInput) {
  return JSON.stringify({
    user_query: agentInput.user_query,
    favorite_sport: agentInput.favorite_sport,
    favorite_team: agentInput.favorite_team,
    experience_level: agentInput.experience_level,
    match_data: agentInput.match_data?.slice(0, 5)
  });
}

export async function generateLLMReply(agentInput) {
  const apiKey = process.env.OPENAI_API_KEY;
  const model = process.env.OPENAI_MODEL || "gpt-4.1-mini";
  if (!apiKey) return null;

  const res = await fetch("https://api.openai.com/v1/responses", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`
    },
    body: JSON.stringify({
      model,
      input: [
        { role: "system", content: SPORTS_COMPANION_SYSTEM_PROMPT },
        { role: "user", content: buildUserMessage(agentInput) }
      ],
      temperature: 0.5,
      max_output_tokens: 240
    })
  });

  if (!res.ok) return null;
  const data = await res.json();

  if (typeof data.output_text === "string" && data.output_text.trim()) {
    return data.output_text.trim();
  }

  const text = (data.output || [])
    .flatMap((item) => item.content || [])
    .filter((c) => c.type === "output_text")
    .map((c) => c.text)
    .join("\n")
    .trim();

  return text || null;
}
