import { describe, expect, it } from "vitest";
import { generateAssistantReply } from "@/services/ai-assistant";

const mockCtx = {
  fullName: "Agung",
  contactCount: 12,
  openSalesCount: 3,
  potentialAlpFormatted: "Rp 150.000.000",
  expectedAlpFormatted: "Rp 90.000.000",
  actualAlpFormatted: "Rp 45.000.000",
  overdueCount: 1,
};

describe("AI Assistant Knowledge & Playbook Engine", () => {
  it("handles BPJS/asuransi kantor objection with relevant products", () => {
    const res = generateAssistantReply(
      "Prospek bilang: Sudah punya BPJS dan asuransi kantor",
      mockCtx,
      "disabled"
    );
    expect(res.topic).toBe("OBJECTION_HANDLING");
    expect(res.matchedObjections[0]).toContain("BPJS");
    expect(res.matchedProducts.length).toBeGreaterThan(0);
    expect(res.reply).toContain("Empati");
  });

  it("handles unit link fear objection and recommends traditional products", () => {
    const res = generateAssistantReply(
      "Prospek takut unit link rugi atau uang hilang",
      mockCtx,
      "disabled"
    );
    expect(res.topic).toBe("OBJECTION_HANDLING");
    expect(res.matchedProducts).toContain("Allianz LegacyPro");
    expect(res.reply).toContain("Tradisional");
  });

  it("returns Allianz product knowledge for product queries", () => {
    const res = generateAssistantReply(
      "Jelaskan keunggulan Flexi CI dan Allianz Critical Plus",
      mockCtx,
      "disabled"
    );
    expect(res.topic).toBe("PRODUCT_KNOWLEDGE");
    expect(res.matchedProducts).toContain("Flexi CI");
    expect(res.reply).toContain("168");
  });

  it("returns sales playbook script for follow-up queries", () => {
    const res = generateAssistantReply(
      "Berikan skrip WA follow-up setelah kirim ilustrasi",
      mockCtx,
      "disabled"
    );
    expect(res.topic).toBe("SALES_PLAYBOOK");
    expect(res.reply).toContain("Template Skrip");
  });

  it("returns authorized business summary for daily priority queries", () => {
    const res = generateAssistantReply(
      "Apa yang harus saya lakukan hari ini?",
      mockCtx,
      "disabled"
    );
    expect(res.topic).toBe("BUSINESS_SUMMARY");
    expect(res.reply).toContain("Agung");
    expect(res.reply).toContain("Rp 90.000.000");
  });

  it("answers detailed Critical Illness stage and condition queries", () => {
    const res = generateAssistantReply(
      "Apa bedanya Early CI dan Advanced CI untuk karsinoma in situ?",
      mockCtx,
      "disabled"
    );
    expect(res.topic).toBe("SALES_PLAYBOOK");
    expect(res.reply).toContain("Karsinoma In Situ");
    expect(res.matchedProducts).toContain("Flexi CI");
  });
});
