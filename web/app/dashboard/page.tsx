"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { getDashboard, getNotifications, subscribeNotifications } from "@/lib/api";
import { MatchCard } from "@/components/MatchCard";

export default function DashboardPage() {
  const [data, setData] = useState<any>(null);
  const [notifications, setNotifications] = useState<any[]>([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  const load = async () => {
    const raw = localStorage.getItem("sports_user");
    if (!raw) {
      setError("Complete onboarding first.");
      setLoading(false);
      return;
    }

    const user = JSON.parse(raw);
    try {
      const dashboard = await getDashboard(user.id);
      setData(dashboard);
      await subscribeNotifications(user.id);
      const note = await getNotifications(user.id);
      setNotifications(note);
      setError("");
    } catch {
      setError("Failed to load dashboard.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  if (error) {
    return (
      <section className="container narrow">
        <p className="error">{error}</p>
        <Link href="/onboarding">Go to Onboarding</Link>
      </section>
    );
  }

  if (loading || !data) return <section className="container narrow"><p>Loading dashboard...</p></section>;

  return (
    <section className="container">
      <h1>Dashboard</h1>
      <p className="subtitle">Personalized for {data.user.favorite_team} · {data.user.experience_level}</p>
      <div className="prompt-row">
        <Link className="ghost-btn" href="/chat">Open AI Chat</Link>
        <button type="button" className="ghost-btn" onClick={load}>Refresh</button>
      </div>

      <div className="section-grid">
        <div>
          <h2>Best Match of the Day</h2>
          {data.bestMatch ? <MatchCard match={data.bestMatch} highlight /> : <p>No match available.</p>}
        </div>
        <div>
          <h2>Recommended Matches</h2>
          <div className="stack">
            {data.recommendations.map((m: any) => <MatchCard key={m.id} match={m} />)}
          </div>
        </div>
        <div>
          <h2>Live / Upcoming</h2>
          <div className="stack">
            {data.liveUpcoming.map((m: any) => <MatchCard key={m.id} match={m} />)}
          </div>
        </div>
      </div>

      <section className="notifications">
        <h2>Alerts</h2>
        <ul>
          {notifications.slice(0, 5).map((n) => <li key={n.id}>{n.message}</li>)}
        </ul>
      </section>
    </section>
  );
}
