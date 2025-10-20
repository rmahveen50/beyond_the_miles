import { useEffect, useRef, useState } from "react";
import { loadPosts } from "@/lib/storage";
import { topKPosts, buildContext } from "@/lib/retrieval";

type Msg = { role: "user" | "assistant" | "system"; content: string };

const CHAT_ENDPOINT = import.meta.env.VITE_CHAT_ENDPOINT || "/.netlify/functions/chat"; // or your own URL

export default function Chatbot() {
  const [messages, setMessages] = useState<Msg[]>([
    { role: "system", content: "Ask about your trips. I’ll answer using your notes and routes." },
  ]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, busy]);

  async function ask() {
    const q = input.trim();
    if (!q) return;
    setInput("");
    setMessages(m => [...m, { role: "user", content: q }]);
    setBusy(true);

    try {
      const posts = loadPosts();
      const top = topKPosts(q, posts, 4);
      const context = buildContext(top);

      const res = await fetch(CHAT_ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question: q, context }),
      });
      if (!res.ok) throw new Error(`Chat backend error ${res.status}`);
      const data = await res.json();
      const answer = data.answer || "(No answer)";

      setMessages(m => [...m, { role: "assistant", content: answer }]);
    } catch (e: any) {
      setMessages(m => [...m, { role: "assistant", content: `Error: ${e?.message || e}` }]);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="bg-white rounded-3xl border border-neutral-200 p-4 flex flex-col h-[480px]">
      <div className="font-semibold mb-2">Trip Chatbot</div>
      <div ref={scrollRef} className="flex-1 overflow-auto space-y-3 pr-1">
        {messages.filter(m => m.role !== "system").map((m, i) => (
          <div key={i} className={`p-3 rounded-2xl max-w-[85%] ${m.role === "user" ? "bg-neutral-900 text-white ml-auto" : "bg-neutral-100"}`}>
            {m.content}
          </div>
        ))}
        {busy && <div className="text-sm text-neutral-500">Thinking…</div>}
      </div>
      <div className="mt-3 flex gap-2">
        <input
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={e => e.key === "Enter" && ask()}
          className="flex-1 px-3 py-2 rounded-2xl border border-neutral-300"
          placeholder="Ask about hikes near Day 3, distance on Route 66, where I stayed in Kyoto…"
        />
        <button onClick={ask} disabled={busy} className={`px-4 py-2 rounded-2xl ${busy ? "bg-neutral-200 text-neutral-500" : "bg-neutral-900 text-white"}`}>Send</button>
      </div>
    </div>
  );
}
