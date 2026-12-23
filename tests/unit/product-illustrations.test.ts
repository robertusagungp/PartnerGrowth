import { describe, expect, it } from "vitest";
import { ALLIANZ_PRODUCTS } from "@/data/allianz-products";
import { PRODUCT_ILLUSTRATIONS } from "@/data/allianz-product-illustrations";

describe("Allianz Product Illustrations & Timeline Coverage", () => {
  it("provides a complete illustration with premium, benefits, timeline, and scenarios for every Allianz product", () => {
    expect(ALLIANZ_PRODUCTS.length).toBeGreaterThanOrEqual(38);

    for (const product of ALLIANZ_PRODUCTS) {
      const illus = PRODUCT_ILLUSTRATIONS[product.id];
      expect(illus, `Missing illustration for ${product.id}`).toBeDefined();
      if (!illus) continue;
      expect(illus.productId).toBe(product.id);
      expect(illus.personaTitle.trim().length).toBeGreaterThan(5);
      expect(illus.premiumAmount.trim().length).toBeGreaterThan(3);
      expect(illus.benefitMetrics.length).toBeGreaterThanOrEqual(4);
      expect(illus.timeline.length).toBeGreaterThanOrEqual(4);
      expect(illus.scenarios.length).toBeGreaterThanOrEqual(2);
      expect(illus.disclaimer.trim().length).toBeGreaterThan(20);

      for (const step of illus.timeline) {
        expect(step.phase.trim().length).toBeGreaterThan(0);
        expect(step.title.trim().length).toBeGreaterThan(0);
        expect(step.description.trim().length).toBeGreaterThan(10);
        expect(step.amountHighlight.trim().length).toBeGreaterThan(0);
      }
    }
  });
});
