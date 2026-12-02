import { NextResponse } from "next/server";
import { getSessionActor } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { calculateExpectedALP } from "@/calculations/financial";
import { formatIDR } from "@/lib/formatters";
import Decimal from "decimal.js";

/**
 * Controlled server-side AI Business Assistant endpoint.
 * Never executes arbitrary SQL; uses strictly user-scoped deterministic tools.
 * Works deterministically even when AI_PROVIDER=disabled.
 */
export async function POST(req: Request) {
  const actor = await getSessionActor();
  if (!actor) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json();
  const prompt = typeof body.prompt === "string" ? body.prompt.trim().slice(0, 1000) : "";
  if (!prompt) {
    return NextResponse.json({ error: "Pertanyaan tidak boleh kosong" }, { status: 400 });
  }

  // Gather strictly user-scoped deterministic business summary
  const [contactCount, openSales, verifiedAlp, overdueCount] = await Promise.all([
    prisma.contact.count({ where: { ownerId: actor.userId, archivedAt: null } }),
    prisma.salesOpportunity.findMany({
      where: { ownerId: actor.userId, stage: { notIn: ["Closed Lost", "Policy Inforce"] } },
      select: { estimatedEligibleAlp: true, probability: true, title: true, stage: true },
    }),
    prisma.aLPRecord.findMany({
      where: { ownerId: actor.userId, status: { in: ["VERIFIED", "ADJUSTED"] } },
      select: { eligibleAlp: true },
    }),
    prisma.followUpTask.count({
      where: { ownerId: actor.userId, status: "OPEN", dueAt: { lt: new Date() } },
    }),
  ]);

  const potentialAlp = openSales.reduce(
    (acc, o) => acc.plus(o.estimatedEligibleAlp.toString()),
    new Decimal(0)
  );
  const expectedAlp = calculateExpectedALP(
    openSales.map((o) => ({
      estimatedEligibleAlp: o.estimatedEligibleAlp.toString(),
      probability: o.probability.toString(),
    }))
  );
  const actualAlp = verifiedAlp.reduce(
    (acc, r) => acc.plus(r.eligibleAlp.toString()),
    new Decimal(0)
  );

  // Deterministic, grounded response (safe fallback when AI_PROVIDER=disabled or offline)
  const provider = process.env.AI_PROVIDER ?? "disabled";
  const reply = [
    `Ringkasan Bisnis Terotorisasi untuk **${actor.fullName}** (Scope: Workspace Pribadi, Data Aktual per ${new Date().toISOString().slice(0, 10)}):`,
    `- **Bank Nama Aktif**: ${contactCount} kontak`,
    `- **Peluang Penjualan Terbuka**: ${openSales.length} peluang (Potential ALP: ${formatIDR(potentialAlp.toFixed(2))}, Expected ALP: ${formatIDR(expectedAlp.toFixed(2))})`,
    `- **ALP Terverifikasi**: ${formatIDR(actualAlp.toFixed(2))}`,
    `- **Tindak Lanjut Terlambat**: ${overdueCount} tugas`,
    "",
    "**Rekomendasi Aksi Hari Ini**:",
    overdueCount > 0
      ? `1. Prioritaskan ${overdueCount} tindak lanjut yang melewati tenggat.`
      : "1. Tidak ada tindak lanjut terlambat — fokus pada kontak prioritas A di Bank Nama.",
    openSales.length > 0
      ? `2. Tinjau ${openSales.length} peluang terbuka Anda untuk memastikan setiap peluang memiliki langkah berikutnya.`
      : "2. Tambahkan peluang penjualan baru dari Bank Nama untuk mulai memproyeksikan Expected ALP.",
    "",
    `_Catatan: Perhitungan berasal dari engine deterministik server. Provider AI saat ini: \`${provider}\`._`,
  ].join("\n");

  const conversation = await prisma.aIConversation.create({
    data: {
      ownerId: actor.userId,
      title: prompt.slice(0, 80),
      messages: {
        create: [
          { role: "USER", content: prompt },
          {
            role: "ASSISTANT",
            content: reply,
            metadataJson: JSON.stringify({ provider, scope: "PERSONAL_WORKSPACE" }),
          },
        ],
      },
    },
  });

  return NextResponse.json({
    conversationId: conversation.id,
    reply,
    provider,
    scope: "PERSONAL_WORKSPACE",
  });
}
