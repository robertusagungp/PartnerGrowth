"use client";

import Link from "next/link";
import { useState } from "react";
import {
  BookOpen,
  Check,
  Copy,
  MessageSquareText,
  Send,
  Sparkles,
} from "lucide-react";

type TopicType =
  | "OBJECTION_HANDLING"
  | "SALES_PLAYBOOK"
  | "PRODUCT_KNOWLEDGE"
  | "BUSINESS_SUMMARY";

interface ChatMessage {
  role: "user" | "assistant";
  text: string;
  topic?: TopicType;
  matchedProducts?: string[];
}

const TOPIC_LABELS: Record<TopicType, { label: string; badgeClass: string }> = {
  OBJECTION_HANDLING: {
    label: "Objection Handling",
    badgeClass: "bg-rose-50 text-rose-700 border-rose-200",
  },
  SALES_PLAYBOOK: {
    label: "Sales Playbook",
    badgeClass: "bg-violet-50 text-violet-700 border-violet-200",
  },
  PRODUCT_KNOWLEDGE: {
    label: "Knowledge Produk Allianz",
    badgeClass: "bg-emerald-50 text-emerald-700 border-emerald-200",
  },
  BUSINESS_SUMMARY: {
    label: "Workspace Bisnis",
    badgeClass: "bg-blue-50 text-blue-700 border-blue-200",
  },
};

const QUICK_PROMPT_GROUPS = [
  {
    title: "Objection Handling",
    prompts: [
      "Prospek bilang: Sudah punya BPJS dan asuransi kantor",
      "Prospek takut unit link rugi atau uang hilang",
      "Prospek bilang: Premi masih mahal",
      "Prospek bilang: Tanya pasangan dulu",
    ],
  },
  {
    title: "Knowledge Produk Allianz",
    prompts: [
      "Rekomendasi produk kesehatan standalone tanpa unit link",
      "Jelaskan keunggulan Flexi CI dan Allianz Critical Plus",
      "Produk Allianz Syariah untuk warisan dan wakaf",
      "Produk asuransi untuk pemilik UKM dan karyawan",
    ],
  },
  {
    title: "Bisnis & Skrip Follow-Up",
    prompts: [
      "Apa yang harus saya lakukan hari ini?",
      "Berapa estimasi Expected ALP saya?",
      "Berikan skrip WA follow-up setelah kirim ilustrasi",
      "Panduan alur percakapan dan fact-finding",
    ],
  },
];

export default function AiAssistantPage() {
  const [prompt, setPrompt] = useState("");
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [loading, setLoading] = useState(false);
  const [copiedIdx, setCopiedIdx] = useState<number | null>(null);

  async function sendPrompt(question: string) {
    const q = question.trim();
    if (!q || loading) return;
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
        {
          role: "assistant",
          text: data.reply ?? data.error ?? "Gagal memproses.",
          topic: data.topic,
          matchedProducts: Array.isArray(data.matchedProducts) ? data.matchedProducts : [],
        },
      ]);
    } finally {
      setLoading(false);
    }
  }

  async function handleAsk(e: React.FormEvent) {
    e.preventDefault();
    await sendPrompt(prompt);
  }

  async function handleCopy(idx: number, text: string) {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedIdx(idx);
      setTimeout(() => setCopiedIdx((prev) => (prev === idx ? null : prev)), 2000);
    } catch {
      // Ignore if clipboard permission is unavailable
    }
  }

  return (
    <div className="space-y-4 max-w-4xl">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-semibold text-slate-900">Asisten Bisnis AI</h1>
            <span className="text-xs px-2.5 py-0.5 rounded-full bg-blue-100 text-blue-800 font-medium inline-flex items-center gap-1">
              <Sparkles className="w-3 h-3" />
              Produk &amp; Playbook
            </span>
          </div>
          <p className="text-sm text-slate-500 mt-0.5">
            Terhubung ke data workspace Anda, knowledge resmi Produk Allianz, dan Sales Playbook (Objection Handling).
          </p>
        </div>

        <div className="flex items-center gap-2 self-start">
          <Link
            href="/workspace/produk"
            className="inline-flex items-center gap-1.5 text-xs font-medium px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
          >
            <BookOpen className="w-3.5 h-3.5 text-blue-700" />
            Produk Allianz
          </Link>
          <Link
            href="/workspace/playbook"
            className="inline-flex items-center gap-1.5 text-xs font-medium px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
          >
            <MessageSquareText className="w-3.5 h-3.5 text-blue-700" />
            Sales Playbook
          </Link>
        </div>
      </div>

      <div className="bg-white border border-slate-200 rounded-xl p-4 min-h-[340px] space-y-3">
        {messages.length === 0 ? (
          <div className="space-y-4">
            <p className="text-sm text-slate-600">
              Pilih contoh pertanyaan di bawah atau ketik pertanyaan Anda sendiri:
            </p>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {QUICK_PROMPT_GROUPS.map((group) => (
                <div
                  key={group.title}
                  className="bg-slate-50 border border-slate-200 rounded-lg p-3 space-y-2"
                >
                  <div className="text-xs font-semibold text-slate-800">{group.title}</div>
                  <div className="flex flex-col gap-1.5">
                    {group.prompts.map((q) => (
                      <button
                        key={q}
                        type="button"
                        onClick={() => sendPrompt(q)}
                        className="text-left text-xs bg-white hover:bg-blue-50 hover:border-blue-300 border border-slate-200 text-slate-700 px-2.5 py-2 rounded-lg transition"
                      >
                        {q}
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : (
          messages.map((m, idx) => {
            const topicMeta = m.topic ? TOPIC_LABELS[m.topic] : undefined;
            return (
              <div
                key={idx}
                className={`p-3.5 rounded-xl text-sm whitespace-pre-wrap space-y-2 ${
                  m.role === "user"
                    ? "bg-blue-50 text-blue-950 ml-8"
                    : "bg-slate-50 border border-slate-200 text-slate-800 mr-4"
                }`}
              >
                {m.role === "assistant" && (
                  <div className="flex items-center justify-between gap-2 pb-1.5 border-b border-slate-200/70">
                    <div className="flex flex-wrap items-center gap-1.5">
                      {topicMeta && (
                        <span
                          className={`text-[10px] px-2 py-0.5 rounded-full border font-semibold ${topicMeta.badgeClass}`}
                        >
                          {topicMeta.label}
                        </span>
                      )}
                      {m.matchedProducts?.slice(0, 3).map((prod) => (
                        <Link
                          key={prod}
                          href="/workspace/produk"
                          className="text-[10px] px-2 py-0.5 rounded-full bg-white border border-slate-200 text-slate-600 hover:text-blue-700"
                        >
                          {prod}
                        </Link>
                      ))}
                    </div>
                    <button
                      type="button"
                      onClick={() => handleCopy(idx, m.text)}
                      className="inline-flex items-center gap-1 text-[11px] font-medium px-2 py-0.5 rounded border border-slate-200 bg-white text-slate-600 hover:bg-slate-100 shrink-0"
                    >
                      {copiedIdx === idx ? (
                        <>
                          <Check className="w-3 h-3 text-emerald-600" />
                          Tersalin
                        </>
                      ) : (
                        <>
                          <Copy className="w-3 h-3" />
                          Salin
                        </>
                      )}
                    </button>
                  </div>
                )}
                <div className="leading-relaxed">{m.text}</div>
              </div>
            );
          })
        )}
      </div>

      <form onSubmit={handleAsk} className="flex gap-2">
        <input
          type="text"
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          placeholder="Tanyakan produk Allianz, cara jawab keberatan prospek, skrip WA, atau ringkasan bisnis..."
          className="flex-1 bg-white border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-600"
        />
        <button
          type="submit"
          disabled={loading}
          className="bg-blue-700 hover:bg-blue-800 disabled:opacity-60 text-white px-4 py-2 rounded-lg text-sm font-medium inline-flex items-center gap-1.5"
        >
          <Send className="w-4 h-4" />
          {loading ? "Memproses..." : "Kirim"}
        </button>
      </form>
    </div>
  );
}
