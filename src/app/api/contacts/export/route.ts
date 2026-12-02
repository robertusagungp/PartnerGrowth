import { NextResponse } from "next/server";
import * as XLSX from "xlsx";
import { getSessionActor } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { sanitizeSpreadsheetCell } from "@/lib/formatters";

export async function GET(req: Request) {
  const actor = await getSessionActor();
  if (!actor) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const templateOnly = searchParams.get("template") === "true";

  const headers = [
    "ID",
    "Name",
    "Circle",
    "Relationship Type",
    "Relationship Strength (1-5)",
    "Life Stage",
    "Occupation / Business",
    "Est. Monthly Income Range",
    "Est. Liquid Savings Range",
    "Estimate Confidence",
    "Existing Protection",
    "Major Life Event",
    "Readiness (1-5)",
    "Referral Potential (1-5)",
    "Priority Score /100",
    "Segment",
    "Suggested Next Step",
    "Real ALP",
    "Estimated ALP",
    "Status",
  ];

  const rows: unknown[][] = [headers];

  if (!templateOnly) {
    const contacts = await prisma.contact.findMany({
      where: { ownerId: actor.userId, archivedAt: null },
      include: {
        prospectProfile: true,
        scoreSnapshots: { orderBy: { calculatedAt: "desc" }, take: 1 },
      },
      orderBy: { createdAt: "asc" },
    });

    for (const c of contacts) {
      const snap = c.scoreSnapshots[0];
      rows.push([
        sanitizeSpreadsheetCell(c.sourceRefId ?? c.id.slice(0, 8)),
        sanitizeSpreadsheetCell(c.displayName),
        sanitizeSpreadsheetCell(c.circle ?? ""),
        sanitizeSpreadsheetCell(c.relationshipType ?? ""),
        c.relationshipStrength ?? "",
        sanitizeSpreadsheetCell(c.lifeStage ?? ""),
        sanitizeSpreadsheetCell(c.occupation ?? ""),
        sanitizeSpreadsheetCell(c.prospectProfile?.estMonthlyIncomeRange ?? ""),
        sanitizeSpreadsheetCell(c.prospectProfile?.estLiquidSavingsRange ?? ""),
        sanitizeSpreadsheetCell(c.prospectProfile?.estimateConfidence ?? ""),
        sanitizeSpreadsheetCell(c.prospectProfile?.existingProtection ?? ""),
        sanitizeSpreadsheetCell(c.prospectProfile?.majorLifeEvent ?? ""),
        c.prospectProfile?.readinessScore ?? "",
        c.prospectProfile?.referralPotentialScore ?? "",
        snap?.priorityScore ? Number(snap.priorityScore) : "",
        sanitizeSpreadsheetCell(snap?.segment ?? ""),
        sanitizeSpreadsheetCell(snap?.suggestedNextStep ?? ""),
        c.realAlp ? Number(c.realAlp) : "",
        c.estimatedAlp ? Number(c.estimatedAlp) : "",
        sanitizeSpreadsheetCell(c.pipelineStatus),
      ]);
    }
  }

  const wb = XLSX.utils.book_new();
  const ws = XLSX.utils.aoa_to_sheet(rows);
  XLSX.utils.book_append_sheet(wb, ws, "Circle_Map");
  const buffer = XLSX.write(wb, { type: "buffer", bookType: "xlsx" }) as Buffer;

  return new NextResponse(new Uint8Array(buffer), {
    status: 200,
    headers: {
      "Content-Type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "Content-Disposition": `attachment; filename="${
        templateOnly ? "Bank_Nama_Template.xlsx" : "Bank_Nama_Export.xlsx"
      }"`,
    },
  });
}
