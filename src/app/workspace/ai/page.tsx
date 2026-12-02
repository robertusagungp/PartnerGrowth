"use client";

import { useState } from "react";
import { Send } from "lucide-react";

export default function AiAssistantPage() {
  const [prompt, setPrompt] = useState("");
  const [messages, setMessages] = useState<Array<{ role: "user" | "assistant"; text: string }>>([]);
  const [loading, setLoading] = useState(false);

  async function handleAsk(e: React.FormEvent) {
    e.preventDefault();
    if (!prompt.trim() || loading) return;
    const q = prompt.trim();
    setPrompt("");
    setMessages((prev) => [...prev, { role: "user", text: q }]);
    setLoading(true);

    try {
      const res = await fetch("/api/ai", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt: q }),
      });
      const data = await res.json();
      setMessages((prev) => [
        ...prev,
        { role: "assistant", text: data.reply ?? data.error ?? "Gagal memproses." },
      ]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-4 max-w-3xl">
      <div>
        <h1 className="text-2xl font-semibold text-slate-900">Asisten Bisnis AI</h1>
        <p className="text-sm text-slate-500">
          Berbasis data terotorisasi di workspace Anda dan engine kalkulasi deterministik.
        </p>
      </div>

      <div className="bg-white border border-slate-200 rounded-xl p-4 min-h-[300px] space-y-3">
        {messages.length === 0 ? (
          <div className="text-sm text-slate-500 space-y-2">
            <p>Contoh pertanyaan:</p>
            <div className="flex flex-wrap gap-2">
              {[
                "Apa yang harus saya lakukan hari ini?",
                "Berapa estimasi Expected ALP saya?",
                "Apa gap target saya saat ini?",
              ].map((q) => (
                <button
                  key={q}
                  type="button"
                  onClick={() => setPrompt(q)}
                  className="text-xs bg-slate-100 hover:bg-slate-200 text-slate-700 px-3 py-1.5 rounded-lg"
                >
                  {q}
                </button>
              ))}
            </div>
          </div>
        ) : (
          messages.map((m, idx) => (
            <div
              key={idx}
              className={`p-3 rounded-lg text-sm whitespace-pre-wrap ${
                m.role === "user"
                  ? "bg-blue-50 text-blue-950 ml-8"
                  : "bg-slate-50 border border-slate-200 text-slate-800 mr-8"
              }`}
            >
              {m.text}
            </div>
          ))
        )}
      </div>

      <form onSubmit={handleAsk} className="flex gap-2">
        <input
          type="text"
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          placeholder="Tanyakan ringkasan bisnis atau prioritas Anda..."
          className="flex-1 bg-white border border-slate-300 rounded-lg px-3 py-2 text-sm"
        />
        <button
          type="submit"
          disabled={loading}
          className="bg-blue-700 hover:bg-blue-800 text-white px-4 py-2 rounded-lg text-sm font-medium inline-flex items-center gap-1.5"
        >
          <Send className="w-4 h-4" /> Kirim
        </button>
      </form>
    </div>
  );
}
