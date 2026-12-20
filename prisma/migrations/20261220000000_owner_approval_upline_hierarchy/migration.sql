-- CreateEnum
CREATE TYPE "AccountStatus" AS ENUM ('PENDING_APPROVAL', 'ACTIVE', 'REJECTED', 'SUSPENDED');

-- AlterTable
ALTER TABLE "User"
  ADD COLUMN "accountStatus" "AccountStatus" NOT NULL DEFAULT 'ACTIVE',
  ADD COLUMN "referralCode" TEXT,
  ADD COLUMN "requestedUplineId" TEXT,
  ADD COLUMN "requestedRole" "RoleCode",
  ADD COLUMN "registrationNote" TEXT,
  ADD COLUMN "approvedById" TEXT,
  ADD COLUMN "approvedAt" TIMESTAMP(3),
  ADD COLUMN "rejectedById" TEXT,
  ADD COLUMN "rejectedAt" TIMESTAMP(3),
  ADD COLUMN "rejectionReason" TEXT;

-- AlterTable
ALTER TABLE "PartnerInvitation"
  ADD COLUMN "inviteeFullName" TEXT,
  ADD COLUMN "inviteePhone" TEXT,
  ADD COLUMN "uplineId" TEXT,
  ADD COLUMN "approvedById" TEXT,
  ADD COLUMN "approvedAt" TIMESTAMP(3);

-- CreateIndex
CREATE UNIQUE INDEX "User_referralCode_key" ON "User"("referralCode");

-- CreateIndex
CREATE INDEX "User_accountStatus_idx" ON "User"("accountStatus");

-- CreateIndex
CREATE INDEX "User_requestedUplineId_idx" ON "User"("requestedUplineId");

-- CreateIndex
CREATE INDEX "PartnerInvitation_uplineId_idx" ON "PartnerInvitation"("uplineId");

-- AddForeignKey
ALTER TABLE "User"
  ADD CONSTRAINT "User_requestedUplineId_fkey"
  FOREIGN KEY ("requestedUplineId") REFERENCES "User"("id")
  ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PartnerInvitation"
  ADD CONSTRAINT "PartnerInvitation_uplineId_fkey"
  FOREIGN KEY ("uplineId") REFERENCES "User"("id")
  ON DELETE SET NULL ON UPDATE CASCADE;
