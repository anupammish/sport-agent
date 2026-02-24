"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { getTodayMatches, getTrendingMatches } from "@/lib/api";
import { MatchCard } from "@/components/MatchCard";

export default function LandingPage() {
  const router = useRouter();
  const [today, setToday] = useState<any[]>([]);
  const [trending, setTrending] = useState<any[]>([]);
  const [question, setQuestion] = useState("What should I watch tonight?");

  useEffect(() => {
    const load = async () => {
      try {
        const [todayData, trendingData] = await Promise.all([getTodayMatches(), getTrendingMatches()]);
        setToday(todayData);
        setTrending(trendingData);
      } catch {
        setToday([]);
        setTrending([]);
      }
    };

    load();
  }, []);

  const openChat = (e: React.FormEvent) => {
    e.preventDefault();
    router.push(`/chat?q=${encodeURIComponent(question)}`);
  };

  return (
    <section className="container">
      <div className="hero">
        <p className="eyebrow">Live Sports + AI</p>
        <h1>Your AI Sports Companion</h1>
        <p>Find the best game, get fast predictions, and chat with your personal sports agent.</p>
        <form className="chat-focus" onSubmit={openChat}>
          <input value={question} onChange={(e) => setQuestion(e.target.value)} aria-label="chat prompt" />
          <button type="submit">Ask Agent</button>
        </form>
      </div>

      <section className="section-grid">
        <div>
          <h2>Today&apos;s Matches</h2>
          <div className="stack">
            {today.slice(0, 3).map((m: any) => <MatchCard key={m.id} match={m} />)}
          </div>
        </div>
        <div>
          <h2>Trending Games</h2>
          <div className="stack">
            {trending.slice(0, 3).map((m: any) => <MatchCard key={m.id} match={m} />)}
          </div>
        </div>
        <div>
          <h2>Quick Predictions</h2>
          <div className="stack">
            {trending.slice(0, 3).map((m: any) => (
              <article key={m.id} className="prediction-card">
                <h3>{m.homeTeam} vs {m.awayTeam}</h3>
                <p>👉 Pick: {m.prediction?.pick}</p>
                <p>👉 Confidence: {m.prediction?.confidence}</p>
                <p>👉 Why: {m.prediction?.reason}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <p className="cta-row">
        New here? <Link href="/onboarding">Set your preferences</Link> for personalized recommendations.
      </p>
    </section>
  );
}
