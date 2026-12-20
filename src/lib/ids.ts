export function createId(prefix: string) {
  return `${prefix}-${crypto.randomUUID()}`;
}

export function createTrackingToken() {
  const bytes = new Uint8Array(24);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join("");
}

export function createOrderNumber(sequence: number) {
  return `ADG-2026-${String(sequence).padStart(4, "0")}`;
}
