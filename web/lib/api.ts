const API_BASE = process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:4000";

export type OnboardingInput = {
  favorite_sport: string;
  favorite_team: string;
  experience_level: "Casual" | "Regular" | "Advanced";
};

export async function createUser(payload: OnboardingInput) {
  const res = await fetch(`${API_BASE}/api/users`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload)
  });
  if (!res.ok) throw new Error("Failed to create user");
  return res.json();
}

export async function getCatalog() {
  const res = await fetch(`${API_BASE}/api/config/catalog`, { cache: "no-store" });
  if (!res.ok) throw new Error("Failed to fetch catalog");
  return res.json();
}

export async function getTodayMatches() {
  const res = await fetch(`${API_BASE}/api/matches/today`, { cache: "no-store" });
  if (!res.ok) throw new Error("Failed to fetch today matches");
  return res.json();
}

export async function getTrendingMatches() {
  const res = await fetch(`${API_BASE}/api/matches/trending`, { cache: "no-store" });
  if (!res.ok) throw new Error("Failed to fetch trending matches");
  return res.json();
}

export async function getDashboard(userId: string) {
  const res = await fetch(`${API_BASE}/api/matches/dashboard/${userId}`, { cache: "no-store" });
  if (!res.ok) throw new Error("Failed to fetch dashboard");
  return res.json();
}

export async function getChatHistory(userId: string) {
  const res = await fetch(`${API_BASE}/api/chat/${userId}`, { cache: "no-store" });
  if (!res.ok) throw new Error("Failed to fetch chat history");
  return res.json();
}

export async function sendChat(userId: string, user_query: string) {
  const res = await fetch(`${API_BASE}/api/chat`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ userId, user_query })
  });
  if (!res.ok) throw new Error("Failed to send chat");
  return res.json() as Promise<{ reply: string; followups?: string[] }>;
}

export async function subscribeNotifications(userId: string) {
  const res = await fetch(`${API_BASE}/api/notifications/subscribe`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ userId })
  });
  if (!res.ok) throw new Error("Failed to subscribe notifications");
  return res.json();
}

export async function getNotifications(userId: string) {
  const res = await fetch(`${API_BASE}/api/notifications/${userId}`, { cache: "no-store" });
  if (!res.ok) throw new Error("Failed to fetch notifications");
  return res.json();
}
