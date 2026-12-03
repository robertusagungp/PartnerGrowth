import { ALLIANZ_PRODUCTS, type AllianzProduct } from "@/data/allianz-products";
import {
  CI_CONDITIONS,
  CI_PRODUCT_COMPARISON,
  CI_STAGE_SUMMARY,
} from "@/data/critical-illness-knowledge";
import {
  CONVERSATION_FLOW,
  OBJECTION_ITEMS,
  SALES_SCRIPTS,
  type ObjectionItem,
  type SalesScript,
} from "@/data/sales-playbook";

export type AssistantTopic =
  | "OBJECTION_HANDLING"
  | "SALES_PLAYBOOK"
  | "PRODUCT_KNOWLEDGE"
  | "BUSINESS_SUMMARY";

export interface BusinessContextSummary {
  fullName: string;
  contactCount: number;
  openSalesCount: number;
  potentialAlpFormatted: string;
  expectedAlpFormatted: string;
  actualAlpFormatted: string;
  overdueCount: number;
}

export interface AssistantResponse {
  reply: string;
  topic: AssistantTopic;
  matchedProducts: string[];
  matchedObjections: string[];
}

function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .split(/\s+/)
    .filter((w) => w.length >= 2);
}

function scoreMatch(queryTokens: string[], rawQuery: string, corpus: string): number {
  const lowerCorpus = corpus.toLowerCase();
  let score = 0;
  for (const token of queryTokens) {
    if (lowerCorpus.includes(token)) {
      score += token.length >= 5 ? 3 : 1;
    }
  }
  if (rawQuery.length >= 5 && lowerCorpus.includes(rawQuery)) {
    score += 8;
  }
  return score;
}

function findBestObjections(prompt: string, limit = 2): Array<{ item: ObjectionItem; score: number }> {
  const tokens = tokenize(prompt);
  const q = prompt.toLowerCase();

  return OBJECTION_ITEMS.map((item) => {
    const corpus = [
      item.objection,
      item.category,
      item.hiddenConcern,
      item.responseFramework.empathy,
      item.responseFramework.reframe,
      item.fullScript,
      ...item.recommendedProducts,
    ].join(" ");
    let score = scoreMatch(tokens, q, corpus);

    // Boost exact domain objection triggers
    if (q.includes("bpjs") && item.id === "obj-bpjs") score += 15;
    if ((q.includes("mahal") || q.includes("budget")) && item.id === "obj-expensive") score += 12;
    if ((q.includes("unit link") || q.includes("rugi") || q.includes("hilang")) && item.id === "obj-unitlink-loss") score += 14;
    if ((q.includes("muda") || q.includes("sehat")) && item.id === "obj-young-healthy") score += 12;
    if ((q.includes("istri") || q.includes("suami") || q.includes("pasangan") || q.includes("orang tua")) && item.id === "obj-ask-spouse") score += 14;
    if ((q.includes("klaim") || q.includes("ribet") || q.includes("susah")) && item.id === "obj-claim-hard") score += 14;
    if ((q.includes("deposito") || q.includes("saham") || q.includes("properti") || q.includes("tabungan")) && item.id === "obj-self-invest") score += 12;
    if ((q.includes("syariah") || q.includes("halal")) && item.id === "obj-syariah-concern") score += 12;
    if ((q.includes("kompetitor") || q.includes("perusahaan lain") || q.includes("sudah punya asuransi")) && item.id === "obj-has-competitor") score += 12;
    if ((q.includes("komitmen") || q.includes("takut tidak sanggup") || q.includes("bayar lama")) && item.id === "obj-long-commitment") score += 12;
    if ((q.includes("menikah") || q.includes("punya anak")) && item.id === "obj-wait-married-kids") score += 12;
    if ((q.includes("riwayat") || q.includes("ditolak") || q.includes("underwriting")) && item.id === "obj-preexisting") score += 14;

    return { item, score };
  })
    .filter((entry) => entry.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit);
}

function findBestProducts(prompt: string, limit = 3): Array<{ item: AllianzProduct; score: number }> {
  const tokens = tokenize(prompt);
  const q = prompt.toLowerCase();

  return ALLIANZ_PRODUCTS.map((item) => {
    const corpus = [
      item.name,
      item.category,
      item.type,
      item.entity,
      item.tagline,
      item.summary,
      item.targetAudience,
      item.agentPitchTip,
      ...item.keyBenefits,
      ...item.highlights,
    ].join(" ");
    let score = scoreMatch(tokens, q, corpus);

    if (q.includes(item.name.toLowerCase())) score += 20;
    if (q.includes("syariah") && item.entity === "Allianz Syariah") score += 6;
    if ((q.includes("ukm") || q.includes("umkm") || q.includes("karyawan") || q.includes("perusahaan")) && (item.category === "Kumpulan & Pensiun" || item.id === "allianz-usahaku")) score += 6;
    if ((q.includes("travel") || q.includes("perjalanan") || q.includes("visa")) && item.id === "travelpro") score += 12;
    if ((q.includes("mobil") || q.includes("kendaraan")) && item.id === "allianz-mobilku") score += 12;
    if ((q.includes("rumah") || q.includes("properti")) && item.id === "rumahku-plus") score += 12;
    if ((q.includes("kanker") || q.includes("cancer")) && item.id === "smartmed-cancer") score += 12;
    if (q.includes("warisan") && (item.id === "allianz-legacypro" || item.id === "allisya-legacymax")) score += 8;

    return { item, score };
  })
    .filter((entry) => entry.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit);
}

function findBestScripts(prompt: string, limit = 2): Array<{ item: SalesScript; score: number }> {
  const tokens = tokenize(prompt);
  const q = prompt.toLowerCase();

  return SALES_SCRIPTS.map((item) => {
    const corpus = [item.title, item.category, item.goal, item.template, item.tips].join(" ");
    const score = scoreMatch(tokens, q, corpus);
    return { item, score };
  })
    .filter((entry) => entry.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit);
}

function buildBusinessSummaryReply(ctx: BusinessContextSummary, provider: string): string {
  return [
    `Ringkasan Bisnis Terotorisasi untuk **${ctx.fullName}** (Scope: Workspace Pribadi, Data Aktual per ${new Date().toISOString().slice(0, 10)}):`,
    `- **Bank Nama Aktif**: ${ctx.contactCount} kontak`,
    `- **Peluang Penjualan Terbuka**: ${ctx.openSalesCount} peluang (Potential ALP: ${ctx.potentialAlpFormatted}, Expected ALP: ${ctx.expectedAlpFormatted})`,
    `- **ALP Terverifikasi**: ${ctx.actualAlpFormatted}`,
    `- **Tindak Lanjut Terlambat**: ${ctx.overdueCount} tugas`,
    "",
    "**Rekomendasi Aksi Hari Ini**:",
    ctx.overdueCount > 0
      ? `1. Prioritaskan ${ctx.overdueCount} tindak lanjut yang melewati tenggat.`
      : "1. Tidak ada tindak lanjut terlambat — fokus pada kontak prioritas A di Bank Nama.",
    ctx.openSalesCount > 0
      ? `2. Tinjau ${ctx.openSalesCount} peluang terbuka Anda dan gunakan skrip di tab Sales Playbook untuk follow-up.`
      : "2. Tambahkan peluang penjualan baru dari Bank Nama untuk mulai memproyeksikan Expected ALP.",
    "",
    `_Tip: Anda juga bisa menanyakan materi **Produk Allianz** (mis. "Jelaskan Flexi CI") atau **Objection Handling** (mis. "Prospek bilang sudah punya BPJS"). Provider AI: \`${provider}\`._`,
  ].join("\n");
}

/**
 * Generates an assistant response grounded in:
 * 1) Sales Playbook & Objection Handling knowledge
 * 2) Official Allianz Product knowledge
 * 3) Deterministic user-scoped workspace metrics
 */
export function generateAssistantReply(
  prompt: string,
  ctx: BusinessContextSummary,
  provider: string
): AssistantResponse {
  const q = prompt.toLowerCase();

  const isBusinessQuery =
    /(hari ini|expected alp|potential alp|alp saya|gap|target|bank nama|pipeline|komisi|ringkasan bisnis|tugas terlambat)/i.test(
      q
    );

  const isObjectionSignal =
    /(keberatan|objection|prospek bilang|nasabah bilang|cara jawab|handling|tolak|alasan|bpjs|mahal|rugi|unit link|tanya istri|tanya suami|tanya pasangan|klaim susah|ribet|belum butuh|riwayat sakit|ditolak|takut bayar|komitmen)/i.test(
      q
    );

  const isPlaybookSignal =
    /(skrip|script|template|whatsapp|chat wa|follow up|follow-up|followup|referral|warm market|policy review|fact finding|fact-finding|alur percakapan|closing)/i.test(
      q
    );

  const isProductSignal =
    /(produk|rekomendasi|allianz|asuransi|jiwa|kesehatan|penyakit kritis|syariah|allisya|smartlink|legacypro|legacymax|flexi|pasti|critical|smartmed|hscp|travelpro|mobilku|rumahku|usahaku|dplk|rider|payor|addb|tpd|tasbih|cerdas|enterprise|marine cargo|warisan|kanker)/i.test(
      q
    );

  const isCriticalIllnessDetailQuery =
    /(early ci|early stage|intermediate ci|intermediate stage|advanced ci|advanced stage|catastrophic|karsinoma|in situ|angioplasty|stent|pacemaker|defibrilator|bypass|cabg|gagal ginjal|cuci darah|alzheimer|parkinson|multiple sclerosis|transplantasi|daftar penyakit|list penyakit|bedanya early)/i.test(
      q
    );

  // 0. Detailed Critical Illness (Early/Intermediate/Advanced/Catastrophic) Knowledge
  if (isCriticalIllnessDetailQuery && !isBusinessQuery) {
    const tokens = tokenize(prompt);
    const matchedCi = CI_CONDITIONS.map((item) => {
      const corpus = [
        item.name,
        item.stage,
        item.organGroup,
        item.simpleExplanation,
        item.medicalContext,
        ...item.coveredBy.map((c) => `${c.product} ${c.planNote}`),
      ].join(" ");
      let score = scoreMatch(tokens, q, corpus);
      if (q.includes("early") && item.stage === "Early Stage") score += 6;
      if (q.includes("intermediate") && item.stage === "Intermediate Stage") score += 6;
      if (q.includes("advanced") && item.stage === "Advanced Stage") score += 6;
      if (q.includes("catastrophic") && item.stage === "Catastrophic Stage") score += 6;
      return { item, score };
    })
      .filter((e) => e.score > 0)
      .sort((a, b) => b.score - a.score)
      .slice(0, 4);

    if (matchedCi.length > 0) {
      const lines: string[] = [
        "**Kamus Penyakit Kritis (CI) Allianz — Penjelasan Detail & Cakupan Produk**:",
      ];

      if (q.includes("bedanya") || q.includes("tahap") || q.includes("stage")) {
        lines.push(
          "",
          `- **Early Stage**: ${CI_STAGE_SUMMARY["Early Stage"]}`,
          `- **Intermediate Stage**: ${CI_STAGE_SUMMARY["Intermediate Stage"]}`,
          `- **Advanced Stage**: ${CI_STAGE_SUMMARY["Advanced Stage"]}`,
          `- **Catastrophic Stage**: ${CI_STAGE_SUMMARY["Catastrophic Stage"]}`
        );
      }

      for (const { item } of matchedCi) {
        lines.push(
          "",
          `### ${item.name} (${item.stage})`,
          `${item.simpleExplanation}`,
          `- **Konteks Klaim**: ${item.medicalContext}`,
          `- **Dicover Oleh**: ${item.coveredBy.map((c) => `${c.product} (${c.planNote})`).join(" | ")}`
        );
      }

      lines.push(
        "",
        `**Ringkasan Matriks Produk CI**: ${CI_PRODUCT_COMPARISON.map((m) => `${m.product} (${m.totalConditions})`).join(", ")}.`
      );

      return {
        reply: lines.join("\n"),
        topic: "SALES_PLAYBOOK",
        matchedProducts: Array.from(
          new Set(matchedCi.flatMap((m) => m.item.coveredBy.map((c) => c.product)))
        ),
        matchedObjections: [],
      };
    }
  }

  // 1. Objection Handling
  if (isObjectionSignal && !isBusinessQuery) {
    const matched = findBestObjections(prompt, 2);
    if (matched.length > 0) {
      const primary = matched[0]!.item;
      const relatedProducts = ALLIANZ_PRODUCTS.filter((p) =>
        primary.recommendedProducts.includes(p.name)
      );

      const lines: string[] = [
        `**Strategi Objection Handling** (${primary.category})`,
        `> Keberatan: *"${primary.objection}"*`,
        "",
        `- **Maksud Tersembunyi Prospek**: ${primary.hiddenConcern}`,
        `- **1. Empati**: ${primary.responseFramework.empathy}`,
        `- **2. Reframe**: ${primary.responseFramework.reframe}`,
        `- **3. Pertanyaan Balik**: ${primary.responseFramework.closingQuestion}`,
        "",
        "**Skrip Siap Kirim (WhatsApp / Lisan)**:",
        primary.fullScript,
      ];

      if (relatedProducts.length > 0) {
        lines.push("", "**Produk Allianz yang Relevan untuk Diarahkan**:");
        for (const p of relatedProducts) {
          lines.push(`- **${p.name}** (${p.entity}): ${p.tagline}`);
        }
      }

      if (matched.length > 1) {
        const secondary = matched[1]!.item;
        lines.push(
          "",
          `_Keberatan terkait lainnya_: **"${secondary.objection}"** — cek detail lengkapnya di tab **Sales Playbook**.`
        );
      }

      return {
        reply: lines.join("\n"),
        topic: "OBJECTION_HANDLING",
        matchedProducts: relatedProducts.map((p) => p.name),
        matchedObjections: matched.map((m) => m.item.objection),
      };
    }
  }

  // 2. Sales Playbook / Scripts / Fact-Finding
  if (isPlaybookSignal && !isBusinessQuery) {
    if (/(fact finding|fact-finding|alur percakapan|closing)/i.test(q)) {
      const lines = [
        "**Alur Percakapan & Fact-Finding Agen Allianz**:",
        ...CONVERSATION_FLOW.map((step) =>
          [
            `\n**${step.step}. ${step.title}**`,
            `Tujuan: ${step.objective}`,
            `Pertanyaan kunci: ${step.keyQuestions.map((k) => `"${k}"`).join(" | ")}`,
            `Hindari: ${step.avoidThis}`,
          ].join("\n")
        ),
      ];
      return {
        reply: lines.join("\n"),
        topic: "SALES_PLAYBOOK",
        matchedProducts: [],
        matchedObjections: [],
      };
    }

    const matchedScripts = findBestScripts(prompt, 2);
    if (matchedScripts.length > 0) {
      const top = matchedScripts[0]!.item;
      const lines = [
        `**Template Skrip: ${top.title}** (${top.category} • ${top.channel})`,
        `Tujuan: ${top.goal}`,
        "",
        top.template,
        "",
        `**Tips Eksekusi**: ${top.tips}`,
      ];
      if (matchedScripts.length > 1) {
        lines.push(
          "",
          `_Skrip alternatif_: **${matchedScripts[1]!.item.title}** (tersedia di tab **Sales Playbook**).`
        );
      }
      return {
        reply: lines.join("\n"),
        topic: "SALES_PLAYBOOK",
        matchedProducts: [],
        matchedObjections: [],
      };
    }
  }

  // 3. Product Knowledge & Recommendation
  if (isProductSignal && !isBusinessQuery) {
    const matchedProducts = findBestProducts(prompt, 3);
    if (matchedProducts.length > 0) {
      const lines: string[] = [
        "**Rekomendasi & Materi Produk Resmi Allianz** (Sumber: allianz.co.id):",
      ];
      for (const { item: p } of matchedProducts) {
        lines.push(
          "",
          `### ${p.name} (${p.category} • ${p.entity})`,
          `${p.summary}`,
          `- **Manfaat Utama**: ${p.keyBenefits.slice(0, 2).join(" ")}`,
          `- **Target Nasabah**: ${p.targetAudience}`,
          `- **Tips Pitching**: ${p.agentPitchTip}`
        );
      }

      const relatedObj = findBestObjections(prompt, 1);
      if (relatedObj.length > 0 && relatedObj[0]!.score >= 5) {
        lines.push(
          "",
          `**Antisipasi Keberatan Terkait**: Jika prospek berkata *"${relatedObj[0]!.item.objection}"*, gunakan pendekatan: ${relatedObj[0]!.item.responseFramework.reframe}`
        );
      }

      return {
        reply: lines.join("\n"),
        topic: "PRODUCT_KNOWLEDGE",
        matchedProducts: matchedProducts.map((m) => m.item.name),
        matchedObjections: [],
      };
    }
  }

  // 4. Default: Authorized Business Summary
  return {
    reply: buildBusinessSummaryReply(ctx, provider),
    topic: "BUSINESS_SUMMARY",
    matchedProducts: [],
    matchedObjections: [],
  };
}
