"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { getChatHistory, sendChat } from "@/lib/api";

type Message = { id?: string; role: "user" | "assistant"; content: string };

const quickPrompts = [
  "What should I watch?",
  "Who will win tonight?",
  "Explain the biggest match today"
];

export default function ChatPage() {
  const searchParams = useSearchParams();
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [userId, setUserId] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [followups, setFollowups] = useState<string[]>([]);
  const [seededSent, setSeededSent] = useState(false);

  useEffect(() => {
    const init = async () => {
      const raw = localStorage.getItem("sports_user");
      if (!raw) {
        setError("Complete onboarding first.");
        return;
      }
      const user = JSON.parse(raw);
      setUserId(user.id);
      try {
        const history = await getChatHistory(user.id);
        setMessages(history);
      } catch {
        setMessages([{ role: "assistant", content: "Ready when you are. Ask: What should I watch?" }]);
      }

      const seededQuery = searchParams.get("q");
      if (seededQuery) setInput(seededQuery);
    };

    init();
  }, [searchParams]);

  const submitQuery = async (query: string) => {
    if (!query.trim() || !userId) return;

    const userMessage: Message = { role: "user", content: query.trim() };
    setMessages((prev) => [...prev, userMessage]);
    setInput("");
    setLoading(true);

    try {
      const response = await sendChat(userId, userMessage.content);
      setMessages((prev) => [...prev, { role: "assistant", content: response.reply }]);
      setFollowups(response.followups || []);
    } catch {
      setMessages((prev) => [...prev, { role: "assistant", content: "I missed that play. Try again in a second." }]);
      setFollowups([]);
    } finally {
      setLoading(false);
    }
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    await submitQuery(input);
  };

  useEffect(() => {
    const seededQuery = searchParams.get("q");
    if (!seededSent && seededQuery && userId) {
      setSeededSent(true);
      submitQuery(seededQuery);
    }
  }, [searchParams, userId, seededSent]);

  if (error) {
    return (
      <section className="container narrow">
        <p className="error">{error}</p>
        <Link href="/onboarding">Go to Onboarding</Link>
      </section>
    );
  }

  return (
    <section className="container chat-wrap">
      <h1>Sports Companion Agent</h1>
      <div className="prompt-row">
        {quickPrompts.map((prompt) => (
          <button key={prompt} type="button" className="ghost-btn" onClick={() => setInput(prompt)}>{prompt}</button>
        ))}
      </div>
      <div className="chat-box">
        {messages.length === 0 ? <p className="empty">Try: “Who will win tonight?”</p> : null}
        {messages.map((msg, idx) => (
          <div key={msg.id || idx} className={`bubble ${msg.role}`}>
            <p>{msg.content}</p>
          </div>
        ))}
      </div>
      {followups.length > 0 ? (
        <div className="followup-row">
          {followups.map((item) => (
            <button key={item} type="button" className="ghost-btn" onClick={() => submitQuery(item)}>{item}</button>
          ))}
        </div>
      ) : null}
      <form className="chat-input" onSubmit={submit}>
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask anything about today’s matches..."
          aria-label="chat input"
        />
        <button disabled={loading} type="submit">{loading ? "Sending..." : "Send"}</button>
      </form>
    </section>
  );
}
