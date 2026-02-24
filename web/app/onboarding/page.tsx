"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { createUser, getCatalog } from "@/lib/api";

const levels = ["Casual", "Regular", "Advanced"] as const;

type Catalog = {
  sports: string[];
  teamsBySport: Record<string, string[]>;
};

export default function OnboardingPage() {
  const router = useRouter();
  const [catalog, setCatalog] = useState<Catalog>({
    sports: ["soccer", "basketball", "cricket", "tennis"],
    teamsBySport: {
      soccer: ["Arsenal", "Chelsea", "Liverpool"],
      basketball: ["Lakers", "Celtics", "Warriors"],
      cricket: ["India", "Australia", "England"],
      tennis: ["Alcaraz", "Djokovic", "Sabalenka"]
    }
  });

  const [favorite_sport, setSport] = useState("soccer");
  const [favorite_team, setTeam] = useState("Arsenal");
  const [experience_level, setLevel] = useState<(typeof levels)[number]>("Casual");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadCatalog = async () => {
      try {
        const remote = await getCatalog();
        setCatalog(remote);
      } catch {
        // Keep fallback catalog.
      }
    };

    loadCatalog();
  }, []);

  const suggestedTeams = useMemo(() => catalog.teamsBySport[favorite_sport] || [], [catalog, favorite_sport]);

  useEffect(() => {
    if (!suggestedTeams.includes(favorite_team) && suggestedTeams.length > 0) {
      setTeam(suggestedTeams[0]);
    }
  }, [suggestedTeams, favorite_team]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const user = await createUser({ favorite_sport, favorite_team, experience_level });
      localStorage.setItem("sports_user", JSON.stringify(user));
      router.push("/dashboard");
    } catch {
      setError("Could not complete onboarding.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="container narrow">
      <h1>Personalize your Sports Companion</h1>
      <form className="form" onSubmit={handleSubmit}>
        <label>
          Favorite sport
          <select value={favorite_sport} onChange={(e) => setSport(e.target.value)}>
            {catalog.sports.map((sport) => <option key={sport} value={sport}>{sport}</option>)}
          </select>
        </label>
        <label>
          Favorite team/player
          <input list="teams" value={favorite_team} onChange={(e) => setTeam(e.target.value)} required />
          <datalist id="teams">
            {suggestedTeams.map((team) => <option key={team} value={team} />)}
          </datalist>
        </label>
        <label>
          Interest level
          <select value={experience_level} onChange={(e) => setLevel(e.target.value as (typeof levels)[number])}>
            {levels.map((level) => <option key={level} value={level}>{level}</option>)}
          </select>
        </label>
        <button disabled={loading} type="submit">{loading ? "Saving..." : "Continue"}</button>
        {error ? <p className="error">{error}</p> : null}
      </form>
    </section>
  );
}
