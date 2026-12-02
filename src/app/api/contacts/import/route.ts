import { NextResponse } from "next/server";
import * as XLSX from "xlsx";
import { getSessionActor } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { calculateProspectScore } from "@/calculations/scoring";
import { syncClosedWonAlpForContact } from "@/services/bank-nama-sync";
import type { ContactCircle } from "@prisma/client";

const MAX_FILE_BYTES = 5 * 1024 * 1024; // 5MB

const CIRCLE_MAP: Record<string, ContactCircle> = {
  "Inner Circle": "INNER_CIRCLE",
  "Close Circle": "CLOSE_CIRCLE",
  "Extended Circle": "EXTENDED_CIRCLE",
  Referral: "REFERRAL",
  Community: "COMMUNITY",
};

function parseOptionalInt(val: unknown, min: number, max: number): number | null {
  if (val === null || val === undefined || val === "") return null;
  const num = Number(val);
  if (!Number.isFinite(num)) return null;
  const int = Math.round(num);
  return int >= min && int <= max ? int : null;
}

function parseOptionalNumber(val: unknown): number | null {
  if (val === null || val === undefined || val === "") return null;
  const cleaned = typeof val === "string" ? val.replace(/[^\d.-]/g, "") : val;
  const num = Number(cleaned);
  return Number.isFinite(num) && num >= 0 ? num : null;
}

export async function POST(req: Request) {
  const actor = await getSessionActor();
  if (!actor) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const formData = await req.formData();
  const file = formData.get("file") as File | null;
  const mode = (formData.get("mode") as string) || "preview"; // preview | commit

  if (!file) {
    return NextResponse.json({ error: "File Excel wajib diunggah" }, { status: 400 });
  }
  if (file.size > MAX_FILE_BYTES) {
    return NextResponse.json({ error: "Ukuran file maksimal 5MB" }, { status: 400 });
  }
  if (!file.name.toLowerCase().endsWith(".xlsx")) {
    return NextResponse.json({ error: "Hanya file .xlsx yang didukung" }, { status: 400 });
  }

  const buffer = Buffer.from(await file.arrayBuffer());
  const wb = XLSX.read(buffer, { type: "buffer", cellDates: true, cellFormula: false });
  const sheetName = wb.SheetNames.includes("Circle_Map") ? "Circle_Map" : wb.SheetNames[0];
  if (!sheetName) {
    return NextResponse.json({ error: "Worksheet tidak ditemukan" }, { status: 400 });
  }

  const ws = wb.Sheets[sheetName];
  if (!ws) {
    return NextResponse.json({ error: "Worksheet kosong" }, { status: 400 });
  }

  // Row 3 (index 2) is header in List Potensial.xlsx, fallback to index 0 if template
  const rows = XLSX.utils.sheet_to_json<unknown[]>(ws, { header: 1, defval: null });
  const headerIdx = rows.findIndex(
    (r) => Array.isArray(r) && r.some((cell) => String(cell ?? "").trim() === "Name")
  );
  if (headerIdx === -1) {
    return NextResponse.json(
      { error: "Kolom 'Name' tidak ditemukan pada worksheet." },
      { status: 400 }
    );
  }

  const headers = (rows[headerIdx] as unknown[]).map((h) => String(h ?? "").trim());
  const colIndex = (label: string) => headers.indexOf(label);

  const existingContacts = await prisma.contact.findMany({
    where: { ownerId: actor.userId, archivedAt: null },
    select: { id: true, displayName: true, sourceRefId: true },
  });

  const previewRows: Array<{
    rowNumber: number;
    sourceRefId: string | null;
    displayName: string;
    circle: ContactCircle | null;
    relationshipType: string | null;
    relationshipStrength: number | null;
    lifeStage: string | null;
    occupation: string | null;
    estMonthlyIncomeRange: string | null;
    estLiquidSavingsRange: string | null;
    estimateConfidence: string | null;
    existingProtection: string | null;
    majorLifeEvent: string | null;
    readinessScore: number | null;
    referralPotentialScore: number | null;
    realAlp: number | null;
    estimatedAlp: number | null;
    pipelineStatus: string;
    notes: string | null;
    isDuplicate: boolean;
  }> = [];
  const errors: Array<{ rowNumber: number; field: string; message: string }> = [];

  for (let i = headerIdx + 1; i < rows.length; i++) {
    const r = rows[i] as unknown[];
    if (!r || r.every((c) => c === null || c === "")) continue;

    const rawName = r[colIndex("Name")];
    const displayName = rawName ? String(rawName).trim() : "";
    if (!displayName) {
      errors.push({ rowNumber: i + 1, field: "Name", message: "Nama kosong, baris dilewati" });
      continue;
    }

    const sourceRefId = colIndex("ID") >= 0 && r[colIndex("ID")] ? String(r[colIndex("ID")]).trim() : null;
    const rawCircle = colIndex("Circle") >= 0 ? String(r[colIndex("Circle")] ?? "").trim() : "";
    const circle = CIRCLE_MAP[rawCircle] ?? null;

    const isDuplicate = existingContacts.some(
      (c) =>
        c.displayName.toLowerCase() === displayName.toLowerCase() ||
        (sourceRefId && c.sourceRefId === sourceRefId)
    );

    previewRows.push({
      rowNumber: i + 1,
      sourceRefId,
      displayName,
      circle,
      relationshipType:
        colIndex("Relationship Type") >= 0 && r[colIndex("Relationship Type")]
          ? String(r[colIndex("Relationship Type")]).trim()
          : null,
      relationshipStrength: parseOptionalInt(r[colIndex("Relationship Strength (1-5)")], 1, 5),
      lifeStage:
        colIndex("Life Stage") >= 0 && r[colIndex("Life Stage")]
          ? String(r[colIndex("Life Stage")]).trim()
          : null,
      occupation:
        colIndex("Occupation / Business") >= 0 && r[colIndex("Occupation / Business")]
          ? String(r[colIndex("Occupation / Business")]).trim()
          : null,
      estMonthlyIncomeRange:
        colIndex("Est. Monthly Income Range") >= 0 && r[colIndex("Est. Monthly Income Range")]
          ? String(r[colIndex("Est. Monthly Income Range")]).trim()
          : null,
      estLiquidSavingsRange:
        colIndex("Est. Liquid Savings Range") >= 0 && r[colIndex("Est. Liquid Savings Range")]
          ? String(r[colIndex("Est. Liquid Savings Range")]).trim()
          : null,
      estimateConfidence:
        colIndex("Estimate Confidence") >= 0 && r[colIndex("Estimate Confidence")]
          ? String(r[colIndex("Estimate Confidence")]).trim()
          : null,
      existingProtection:
        colIndex("Existing Protection") >= 0 && r[colIndex("Existing Protection")]
          ? String(r[colIndex("Existing Protection")]).trim()
          : null,
      majorLifeEvent:
        colIndex("Major Life Event") >= 0 && r[colIndex("Major Life Event")]
          ? String(r[colIndex("Major Life Event")]).trim()
          : null,
      readinessScore: parseOptionalInt(r[colIndex("Readiness (1-5)")], 1, 5),
      referralPotentialScore: parseOptionalInt(r[colIndex("Referral Potential (1-5)")], 1, 5),
      realAlp: colIndex("Real ALP") >= 0 ? parseOptionalNumber(r[colIndex("Real ALP")]) : null,
      estimatedAlp:
        colIndex("Estimated ALP") >= 0 ? parseOptionalNumber(r[colIndex("Estimated ALP")]) : null,
      pipelineStatus:
        colIndex("Status") >= 0 && r[colIndex("Status")]
          ? String(r[colIndex("Status")]).trim()
          : "Not Contacted",
      notes:
        colIndex("Notes") >= 0 && r[colIndex("Notes")] ? String(r[colIndex("Notes")]).trim() : null,
      isDuplicate,
    });
  }

  if (mode !== "commit") {
    return NextResponse.json({
      mode: "preview",
      sheetName,
      totalRows: previewRows.length,
      duplicateCount: previewRows.filter((r) => r.isDuplicate).length,
      errors,
      sample: previewRows.slice(0, 20),
    });
  }

  let createdCount = 0;
  let skippedCount = 0;

  await prisma.$transaction(async (tx) => {
    const job = await tx.importJob.create({
      data: {
        ownerId: actor.userId,
        fileName: file.name,
        status: "COMPLETED",
        totalRows: previewRows.length,
      },
    });

    for (const row of previewRows) {
      if (row.isDuplicate) {
        skippedCount++;
        continue;
      }

      const score = calculateProspectScore({
        relationshipStrength: row.relationshipStrength,
        estLiquidSavingsRange: row.estLiquidSavingsRange,
        existingProtection: row.existingProtection,
        majorLifeEvent: row.majorLifeEvent,
        readinessScore: row.readinessScore,
        referralPotentialScore: row.referralPotentialScore,
        pipelineStatus: row.pipelineStatus,
        ruleVersion: "corrected-need-v1-draft",
      });

      const created = await tx.contact.create({
        data: {
          ownerId: actor.userId,
          sourceRefId: row.sourceRefId,
          displayName: row.displayName,
          circle: row.circle,
          relationshipType: row.relationshipType,
          relationshipStrength: row.relationshipStrength,
          lifeStage: row.lifeStage,
          occupation: row.occupation,
          pipelineStatus: row.pipelineStatus,
          realAlp: row.realAlp,
          estimatedAlp: row.estimatedAlp,
          roles: { create: [{ roleType: "PROSPECT" }] },
          prospectProfile: {
            create: {
              estMonthlyIncomeRange: row.estMonthlyIncomeRange,
              estLiquidSavingsRange: row.estLiquidSavingsRange,
              estimateConfidence: row.estimateConfidence,
              existingProtection: row.existingProtection,
              majorLifeEvent: row.majorLifeEvent,
              readinessScore: row.readinessScore,
              referralPotentialScore: row.referralPotentialScore,
            },
          },
          ...(row.notes
            ? { notes: { create: { ownerId: actor.userId, content: row.notes } } }
            : {}),
          scoreSnapshots: {
            create: {
              ruleVersionCode: score.ruleVersion,
              savingsScore: score.savingsScore,
              protectionNeedScore: score.protectionNeedScore,
              priorityScore: score.priorityScore,
              segment: score.segment,
              suggestedNextStep: score.suggestedNextStep,
              dataConfidence: score.dataConfidence,
              missingFieldsJson: JSON.stringify(score.missingFields),
            },
          },
        },
      });
      await syncClosedWonAlpForContact(tx, {
        ownerId: actor.userId,
        contactId: created.id,
        contactName: created.displayName,
        pipelineStatus: created.pipelineStatus,
        realAlp: created.realAlp?.toString(),
        estimatedAlp: created.estimatedAlp?.toString(),
      });
      createdCount++;
    }

    await tx.importJob.update({
      where: { id: job.id },
      data: { createdCount, skippedCount },
    });
  });

  return NextResponse.json({
    mode: "commit",
    createdCount,
    skippedCount,
    errorCount: errors.length,
  });
}
