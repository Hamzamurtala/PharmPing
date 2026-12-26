export const DEFAULT_COORDS = {
  latitude: 37.7749,
  longitude: -122.4194,
} as const;

export function calculateDistanceKm(
  lat1?: number | null,
  lon1?: number | null,
  lat2?: number | null,
  lon2?: number | null
): number {
  const aLat = lat1 ?? DEFAULT_COORDS.latitude;
  const aLon = lon1 ?? DEFAULT_COORDS.longitude;
  const bLat = lat2 ?? DEFAULT_COORDS.latitude;
  const bLon = lon2 ?? DEFAULT_COORDS.longitude;

  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(bLat - aLat);
  const dLon = toRad(bLon - aLon);
  const sinLat = Math.sin(dLat / 2);
  const sinLon = Math.sin(dLon / 2);
  const a =
    sinLat * sinLat +
    Math.cos(toRad(aLat)) * Math.cos(toRad(bLat)) * sinLon * sinLon;
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(R * c * 10) / 10;
}

export function formatRequestCode(id: string): string {
  const tail = id.replace(/[^a-zA-Z0-9]/g, "").slice(-4).toUpperCase();
  return `REQ-${tail}`;
}

export function formatPickupCode(code: string): string {
  const clean = code.replace(/\s+/g, "");
  if (clean.length === 6) {
    return `${clean.slice(0, 3)} ${clean.slice(3)}`;
  }
  return clean;
}

export function formatHoldDuration(mins: number): string {
  if (mins >= 60 && mins % 60 === 0) {
    const hrs = mins / 60;
    return `${hrs}-hour hold`;
  }
  return `${mins}-min hold`;
}

export function formatCurrency(value: number | string): string {
  const num = typeof value === "string" ? Number(value) : value;
  if (Number.isNaN(num)) return "₦0.00";
  return `₦${num.toLocaleString("en-NG", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}
