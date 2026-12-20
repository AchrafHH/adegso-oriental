import { describe, expect, it } from "vitest";
import { seedSettings, seedZones } from "@/data/seed";
import { resolveShippingFee } from "@/lib/shipping";

describe("resolveShippingFee", () => {
  it("laisse les frais à confirmer sans tarif", () => {
    expect(resolveShippingFee("Oujda", 100, seedZones, [], seedSettings)).toEqual({
      fee: null,
      confirmed: false,
    });
  });

  it("applique le tarif de la ville puis le tarif national", () => {
    const rates = [
      { id: "r1", zoneId: "oujda", amount: 20 },
      { id: "r2", zoneId: "national", amount: 40 },
    ];
    expect(resolveShippingFee("وجدة", 100, seedZones, rates, seedSettings)).toEqual({ fee: 20, confirmed: true });
    expect(resolveShippingFee("Taza", 100, seedZones, rates, seedSettings)).toEqual({ fee: 40, confirmed: true });
  });

  it("offre la livraison à partir du seuil configuré", () => {
    const settings = { ...seedSettings, freeShippingMinAmount: 200 };
    expect(resolveShippingFee("Oujda", 200, seedZones, [], settings)).toEqual({ fee: 0, confirmed: true });
  });
});
