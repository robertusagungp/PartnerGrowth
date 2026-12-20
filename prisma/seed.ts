import { PrismaClient, RoleCode } from "@prisma/client";
import bcrypt from "bcryptjs";
import { calculateProspectScore } from "../src/calculations/scoring";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding synthetic demo data for PartnerGrowth OS...");

  const roles: RoleCode[] = [
    "PLATFORM_ADMIN",
    "BUSINESS_PARTNER",
    "BUSINESS_EXECUTIVE",
    "PROSPECTIVE_PARTNER",
    "DELEGATED_COACH",
  ];

  for (const code of roles) {
    await prisma.role.upsert({
      where: { code },
      update: {},
      create: { code, name: code.replace(/_/g, " ") },
    });
  }

  const levelBE = await prisma.agencyCareerLevel.upsert({
    where: { code: "BE" },
    update: {},
    create: { code: "BE", name: "Business Executive", rankOrder: 1 },
  });

  const levelBP = await prisma.agencyCareerLevel.upsert({
    where: { code: "BP" },
    update: {},
    create: { code: "BP", name: "Business Partner", rankOrder: 2 },
  });

  await prisma.careerPromotionRule.upsert({
    where: { code: "sim-be-to-bp-v1" },
    update: {},
    create: {
      code: "sim-be-to-bp-v1",
      name: "Simulasi BE → BP (Konfigurabel)",
      fromLevelCode: "BE",
      toLevelCode: "BP",
      personalAlpTarget: 300_000_000,
      teamAlpTarget: 0,
      recruitmentTarget: 2,
      activePartnerTarget: 1,
      isSimulation: true,
      approvalStatus: "SIMULATION_UNVERIFIED",
    },
  });

  const demoPasswordHash = await bcrypt.hash("DemoPass123!", 12);

  // Synthetic Demo Owner (PLATFORM_ADMIN)
  const adminRole = await prisma.role.findUniqueOrThrow({ where: { code: "PLATFORM_ADMIN" } });
  const bpRole = await prisma.role.findUniqueOrThrow({ where: { code: "BUSINESS_PARTNER" } });
  const ownerUser = await prisma.user.upsert({
    where: { email: "owner.demo@partnergrowth.local" },
    update: { fullName: "Robertus Agung Pradana" },
    create: {
      email: "owner.demo@partnergrowth.local",
      passwordHash: demoPasswordHash,
      fullName: "Robertus Agung Pradana",
      accountStatus: "ACTIVE",
      referralCode: "PG-OWNER1",
      profile: { create: { onboardingCompleted: true, onboardingStep: 10 } },
      partnerProfile: { create: { careerLevelId: levelBP.id, isAgencyAuthorized: true } },
      userRoles: {
        create: [
          { roleId: adminRole.id, assignedBy: "SEED" },
          { roleId: bpRole.id, assignedBy: "SEED" },
        ],
      },
    },
  });

  // Synthetic Demo User A (Business Partner under Owner)
  const userA = await prisma.user.upsert({
    where: { email: "andi.demo@partnergrowth.local" },
    update: {},
    create: {
      email: "andi.demo@partnergrowth.local",
      passwordHash: demoPasswordHash,
      fullName: "Andi Pratama (Demo BP)",
      accountStatus: "ACTIVE",
      referralCode: "PG-ANDIBP",
      approvedById: ownerUser.id,
      approvedAt: new Date(),
      profile: { create: { onboardingCompleted: true, onboardingStep: 10 } },
      partnerProfile: { create: { careerLevelId: levelBP.id, isAgencyAuthorized: true } },
      userRoles: { create: { roleId: bpRole.id, assignedBy: "SEED" } },
    },
  });

  await prisma.partnerRelationship.upsert({
    where: {
      uplineId_downlineId_basis: {
        uplineId: ownerUser.id,
        downlineId: userA.id,
        basis: "REPORTING_UPLINE",
      },
    },
    update: {},
    create: {
      uplineId: ownerUser.id,
      downlineId: userA.id,
      basis: "REPORTING_UPLINE",
      canViewTeamMetrics: true,
      canCoach: true,
    },
  });

  // Synthetic Demo User B (Business Executive under Andi)
  const beRole = await prisma.role.findUniqueOrThrow({ where: { code: "BUSINESS_EXECUTIVE" } });
  const userB = await prisma.user.upsert({
    where: { email: "budi.demo@partnergrowth.local" },
    update: {},
    create: {
      email: "budi.demo@partnergrowth.local",
      passwordHash: demoPasswordHash,
      fullName: "Budi Santoso (Demo BE)",
      accountStatus: "ACTIVE",
      referralCode: "PG-BUDIBE",
      approvedById: ownerUser.id,
      approvedAt: new Date(),
      profile: { create: { onboardingCompleted: true, onboardingStep: 10 } },
      partnerProfile: { create: { careerLevelId: levelBE.id, isAgencyAuthorized: true } },
      userRoles: { create: { roleId: beRole.id, assignedBy: "SEED" } },
    },
  });

  await prisma.partnerRelationship.upsert({
    where: {
      uplineId_downlineId_basis: {
        uplineId: userA.id,
        downlineId: userB.id,
        basis: "REPORTING_UPLINE",
      },
    },
    update: {},
    create: {
      uplineId: userA.id,
      downlineId: userB.id,
      basis: "REPORTING_UPLINE",
      canViewTeamMetrics: true,
      canCoach: true,
    },
  });

  // Synthetic contacts ONLY (never real contacts)
  const existingContacts = await prisma.contact.count({ where: { ownerId: userA.id } });
  if (existingContacts === 0) {
    const score = calculateProspectScore({
      relationshipStrength: 5,
      estLiquidSavingsRange: "Rp100–250 jt",
      existingProtection: "Basic",
      majorLifeEvent: "New Child",
      readinessScore: 4,
      referralPotentialScore: 4,
    });

    const c1 = await prisma.contact.create({
      data: {
        ownerId: userA.id,
        displayName: "Contoh Kontak Sintetis 1",
        circle: "CLOSE_CIRCLE",
        relationshipType: "Friend",
        relationshipStrength: 5,
        occupation: "Wiraswasta (Demo)",
        roles: { create: [{ roleType: "PROSPECT" }] },
        prospectProfile: {
          create: {
            estLiquidSavingsRange: "Rp100–250 jt",
            existingProtection: "Basic",
            majorLifeEvent: "New Child",
            readinessScore: 4,
            referralPotentialScore: 4,
          },
        },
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

    await prisma.salesOpportunity.create({
      data: {
        ownerId: userA.id,
        contactId: c1.id,
        title: "Simulasi Proteksi Keluarga",
        productName: "Simulasi Proteksi Jiwa",
        stage: "Illustration Presented",
        premiumAmount: 2_000_000,
        premiumFrequency: "MONTHLY",
        estimatedAnnualizedPremium: 24_000_000,
        estimatedEligibleAlp: 24_000_000,
        probability: 0.55,
        nextAction: "Follow-up hasil ilustrasi",
      },
    });
  }

  console.log("Synthetic demo seed completed.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
