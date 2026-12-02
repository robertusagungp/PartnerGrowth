import { NextResponse } from "next/server";
import { getSessionActor } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import Decimal from "decimal.js";

export async function GET() {
  const actor = await getSessionActor();
  if (!actor) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const records = await prisma.commissionRecord.findMany({
    where: { ownerId: actor.userId },
    include: {
      alpRecord: { select: { id: true, productName: true, policyReference: true } },
      payments: true,
    },
    orderBy: { createdAt: "desc" },
  });

  const sumByStatus = (statuses: string[]) =>
    records
      .filter((r) => statuses.includes(r.status))
      .reduce((acc, r) => acc.plus(r.estimatedCommission.toString()), new Decimal(0))
      .toFixed(2);

  const summary = {
    potentialCommission: sumByStatus(["POTENTIAL", "EXPECTED"]),
    unverifiedCommission: sumByStatus(["UNVERIFIED"]),
    confirmedCommission: records
      .filter((r) => ["CONFIRMED", "PAYABLE", "PAID"].includes(r.status))
      .reduce((acc, r) => acc.plus(r.confirmedAmount.toString()), new Decimal(0))
      .toFixed(2),
    paidCommission: records
      .reduce((acc, r) => acc.plus(r.paidAmount.toString()), new Decimal(0))
      .toFixed(2),
    isSimulationDefault: true,
    simulationNote: "Asumsi simulasi default 23% dari premi eligible (bukan aturan resmi Allianz).",
  };

  return NextResponse.json({ records, summary });
}
