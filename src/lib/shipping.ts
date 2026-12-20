import type { ShippingRate, ShippingZone, StoreSettings } from "@/types/commerce";

export function resolveShippingFee(
  city: string,
  subtotal: number,
  zones: ShippingZone[],
  rates: ShippingRate[],
  settings: StoreSettings,
) {
  if (settings.freeShippingMinAmount && subtotal >= settings.freeShippingMinAmount) {
    return { fee: 0, confirmed: true };
  }

  const normalized = city.trim().toLowerCase();
  const cityZone = zones.find((zone) => {
    if (zone.type !== "city") return false;
    return [zone.matchValue, zone.name.fr, zone.name.ar].some((value) => value.trim().toLowerCase() === normalized);
  });
  const cityRate = cityZone ? rates.find((rate) => rate.zoneId === cityZone.id) : undefined;
  if (cityRate) return { fee: cityRate.amount, confirmed: true };

  const national = zones.find((zone) => zone.type === "national");
  const nationalRate = national ? rates.find((rate) => rate.zoneId === national.id) : undefined;
  if (nationalRate) return { fee: nationalRate.amount, confirmed: true };

  return { fee: null, confirmed: false };
}
