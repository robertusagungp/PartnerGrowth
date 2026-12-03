"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import {
  CONVERSATION_FLOW,
  OBJECTION_CATEGORIES,
  OBJECTION_ITEMS,
  SALES_SCRIPTS,
  SCRIPT_CATEGORIES,
  type ObjectionCategory,
  type ScriptCategory,
} from "@/data/sales-playbook";
import {
  AlertCircle,
  Check,
  Compass,
  Copy,
  Lightbulb,
  MessageSquareText,
  Search,
  ShieldAlert,
  Sparkles,
  UserCheck,
} from "lucide-react";

type PlaybookTab = "objections" | "scripts" | "flow";

export default function SalesPlaybookPage() {
  const [activeTab, setActiveTab] = useState<PlaybookTab>("objections");
  const [search, setSearch] = useState("");
  const [prospectName, setProspectName] = useState("");
  const [agentName, setAgentName] = useState("");
  const [selectedScriptCat, setSelectedScriptCat] = useState<ScriptCategory | "Semua">("Semua");
  const [selectedObjCat, setSelectedObjCat] = useState<ObjectionCategory | "Semua">("Semua");
  const [copiedId, setCopiedId] = useState<string | null>(null);

  function formatTemplate(raw: string): string {
    const pName = prospectName.trim() || "[Nama Prospek]";
    const aName = agentName.trim() || "[Nama Anda]";
    return raw.replaceAll("{PROSPECT_NAME}", pName).replaceAll("{AGENT_NAME}", aName);
  }

  async function handleCopy(id: string, text: string) {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => setCopiedId((prev) => (prev === id ? null : prev)), 2000);
    } catch {
      // Clipboard fallback ignored when unavailable
    }
  }

  const filteredObjections = useMemo(() => {
    const q = search.trim().toLowerCase();
    return OBJECTION_ITEMS.filter((item) => {
      if (selectedObjCat !== "Semua" && item.category !== selectedObjCat) return false;
      if (!q) return true;
      const haystack = [
        item.objection,
        item.category,
        item.hiddenConcern,
        item.fullScript,
        ...item.recommendedProducts,
      ]
        .join(" ")
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [search, selectedObjCat]);

  const filteredScripts = useMemo(() => {
    const q = search.trim().toLowerCase();
    return SALES_SCRIPTS.filter((item) => {
      if (selectedScriptCat !== "Semua" && item.category !== selectedScriptCat) return false;
      if (!q) return true;
      const haystack = [item.title, item.category, item.goal, item.template, item.tips]
        .join(" ")
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [search, selectedScriptCat]);

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold text-slate-900">
            Sales Playbook &amp; Objection Handling
          </h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Skrip siap pakai, jawaban keberatan prospek, dan panduan percakapan agen Allianz
          </p>
        </div>
        <Link
          href="/workspace/produk"
          className="inline-flex items-center gap-1.5 text-xs font-medium px-3 py-2 rounded-lg border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 self-start"
        >
          <Sparkles className="w-3.5 h-3.5 text-blue-700" />
          Lihat Katalog Produk Allianz
        </Link>
      </div>

      {/* Personalization & Search Bar */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-3">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari keberatan, skrip, atau topik..."
              className="w-full pl-9 pr-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
            />
          </div>
          <input
            type="text"
            value={prospectName}
            onChange={(e) => setProspectName(e.target.value)}
            placeholder="Isi Nama Prospek (opsional, auto-fill skrip)"
            className="px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
          />
          <input
            type="text"
            value={agentName}
            onChange={(e) => setAgentName(e.target.value)}
            placeholder="Isi Nama Anda (opsional, auto-fill skrip)"
            className="px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
          />
        </div>

        {/* Mode Tabs */}
        <div className="flex flex-wrap gap-2 pt-1 border-t border-slate-100">
          <button
            type="button"
            onClick={() => setActiveTab("objections")}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold transition ${
              activeTab === "objections"
                ? "bg-blue-700 text-white"
                : "bg-slate-100 text-slate-700 hover:bg-slate-200"
            }`}
          >
            <ShieldAlert className="w-3.5 h-3.5" />
            Objection Handling ({OBJECTION_ITEMS.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("scripts")}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold transition ${
              activeTab === "scripts"
                ? "bg-blue-700 text-white"
                : "bg-slate-100 text-slate-700 hover:bg-slate-200"
            }`}
          >
            <MessageSquareText className="w-3.5 h-3.5" />
            Template Skrip WA ({SALES_SCRIPTS.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("flow")}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold transition ${
              activeTab === "flow"
                ? "bg-blue-700 text-white"
                : "bg-slate-100 text-slate-700 hover:bg-slate-200"
            }`}
          >
            <Compass className="w-3.5 h-3.5" />
            Alur &amp; Fact-Finding ({CONVERSATION_FLOW.length})
          </button>
        </div>
      </div>

      {/* TAB 1: OBJECTION HANDLING */}
      {activeTab === "objections" && (
        <div className="space-y-4">
          <div className="flex flex-wrap gap-1.5">
            {(["Semua", ...OBJECTION_CATEGORIES] as const).map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedObjCat(cat)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition ${
                  selectedObjCat === cat
                    ? "bg-slate-900 text-white border-slate-900"
                    : "bg-white text-slate-700 border-slate-200 hover:bg-slate-50"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {filteredObjections.length === 0 ? (
            <div className="bg-white border border-slate-200 rounded-xl p-8 text-center text-sm text-slate-500">
              Tidak ada keberatan yang cocok dengan pencarian Anda.
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {filteredObjections.map((item) => {
                const formatted = formatTemplate(item.fullScript);
                const isCopied = copiedId === item.id;
                return (
                  <div
                    key={item.id}
                    className="bg-white border border-slate-200 rounded-xl p-5 space-y-3.5 flex flex-col justify-between"
                  >
                    <div className="space-y-3">
                      <div className="flex items-start justify-between gap-2">
                        <span className="text-[11px] px-2.5 py-0.5 rounded-full bg-rose-50 text-rose-700 border border-rose-200 font-medium">
                          {item.category}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleCopy(item.id, formatted)}
                          className="inline-flex items-center gap-1 text-xs font-medium px-2.5 py-1 rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50 shrink-0"
                        >
                          {isCopied ? (
                            <>
                              <Check className="w-3.5 h-3.5 text-emerald-600" />
                              Tersalin
                            </>
                          ) : (
                            <>
                              <Copy className="w-3.5 h-3.5" />
                              Salin Jawaban
                            </>
                          )}
                        </button>
                      </div>

                      <h2 className="text-base font-semibold text-slate-900">
                        &ldquo;{item.objection}&rdquo;
                      </h2>

                      <div className="bg-slate-50 border border-slate-200 rounded-lg p-3 text-xs text-slate-600">
                        <span className="font-semibold text-slate-800">Maksud tersembunyi: </span>
                        {item.hiddenConcern}
                      </div>

                      {/* 3-Step Breakdown */}
                      <div className="space-y-1.5 text-xs text-slate-700">
                        <div>
                          <span className="font-semibold text-blue-700">1. Empati: </span>
                          {formatTemplate(item.responseFramework.empathy)}
                        </div>
                        <div>
                          <span className="font-semibold text-blue-700">2. Reframe: </span>
                          {formatTemplate(item.responseFramework.reframe)}
                        </div>
                        <div>
                          <span className="font-semibold text-blue-700">3. Tanya Balik: </span>
                          {formatTemplate(item.responseFramework.closingQuestion)}
                        </div>
                      </div>

                      {/* Ready Script */}
                      <div className="bg-blue-50/60 border border-blue-200 rounded-lg p-3 text-xs text-slate-800 leading-relaxed whitespace-pre-line">
                        {formatted}
                      </div>
                    </div>

                    {/* Recommended Products */}
                    <div className="pt-2 border-t border-slate-100 flex flex-wrap items-center gap-1.5">
                      <span className="text-[11px] text-slate-500 font-medium">Produk relevan:</span>
                      {item.recommendedProducts.map((prod) => (
                        <Link
                          key={prod}
                          href="/workspace/produk"
                          className="text-[11px] px-2 py-0.5 rounded bg-slate-100 text-slate-700 hover:bg-blue-100 hover:text-blue-800 transition"
                        >
                          {prod}
                        </Link>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* TAB 2: TEMPLATE SKRIP WA */}
      {activeTab === "scripts" && (
        <div className="space-y-4">
          <div className="flex flex-wrap gap-1.5">
            {(["Semua", ...SCRIPT_CATEGORIES] as const).map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedScriptCat(cat)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition ${
                  selectedScriptCat === cat
                    ? "bg-slate-900 text-white border-slate-900"
                    : "bg-white text-slate-700 border-slate-200 hover:bg-slate-50"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {filteredScripts.length === 0 ? (
            <div className="bg-white border border-slate-200 rounded-xl p-8 text-center text-sm text-slate-500">
              Tidak ada skrip yang cocok dengan pencarian Anda.
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {filteredScripts.map((script) => {
                const formatted = formatTemplate(script.template);
                const isCopied = copiedId === script.id;
                return (
                  <div
                    key={script.id}
                    className="bg-white border border-slate-200 rounded-xl p-5 space-y-3 flex flex-col justify-between"
                  >
                    <div className="space-y-3">
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="text-[11px] px-2.5 py-0.5 rounded-full bg-blue-50 text-blue-700 border border-blue-200 font-medium">
                            {script.category}
                          </span>
                          <span className="text-[11px] px-2 py-0.5 rounded-full bg-slate-100 text-slate-600">
                            {script.channel}
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleCopy(script.id, formatted)}
                          className="inline-flex items-center gap-1 text-xs font-medium px-2.5 py-1 rounded-lg bg-blue-700 text-white hover:bg-blue-800 shrink-0"
                        >
                          {isCopied ? (
                            <>
                              <Check className="w-3.5 h-3.5" />
                              Tersalin
                            </>
                          ) : (
                            <>
                              <Copy className="w-3.5 h-3.5" />
                              Salin Skrip
                            </>
                          )}
                        </button>
                      </div>

                      <div>
                        <h2 className="text-base font-semibold text-slate-900">{script.title}</h2>
                        <p className="text-xs text-slate-500 mt-0.5">Tujuan: {script.goal}</p>
                      </div>

                      <div className="bg-slate-50 border border-slate-200 rounded-lg p-3.5 text-sm text-slate-800 leading-relaxed whitespace-pre-line">
                        {formatted}
                      </div>
                    </div>

                    <div className="bg-amber-50 border border-amber-200 rounded-lg p-3 text-xs text-amber-950 flex items-start gap-2">
                      <Lightbulb className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
                      <span>{script.tips}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* TAB 3: ALUR PERCAKAPAN & FACT-FINDING */}
      {activeTab === "flow" && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {CONVERSATION_FLOW.map((stage) => (
            <div
              key={stage.step}
              className="bg-white border border-slate-200 rounded-xl p-5 space-y-3"
            >
              <div className="flex items-center gap-2.5">
                <div className="h-7 w-7 rounded-lg bg-blue-700 text-white flex items-center justify-center text-xs font-bold shrink-0">
                  {stage.step}
                </div>
                <h2 className="text-base font-semibold text-slate-900">{stage.title}</h2>
              </div>

              <p className="text-sm text-slate-600">{stage.objective}</p>

              <div>
                <div className="text-xs font-semibold text-slate-700 flex items-center gap-1.5 mb-1.5">
                  <UserCheck className="w-3.5 h-3.5 text-emerald-600" />
                  Pertanyaan Kunci
                </div>
                <ul className="space-y-1.5">
                  {stage.keyQuestions.map((q, idx) => (
                    <li key={idx} className="text-xs text-slate-700 flex items-start gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-blue-600 mt-1.5 shrink-0" />
                      <span>{q}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="bg-rose-50 border border-rose-200 rounded-lg p-3 text-xs text-rose-900 flex items-start gap-2">
                <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                <div>
                  <span className="font-semibold">Hindari: </span>
                  {stage.avoidThis}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
