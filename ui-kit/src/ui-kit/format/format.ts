// Vietnamese formats for every admin app (16 PF-05: "250.000 ₫", "dd/MM/yyyy HH:mm" Vietnam time).
// Pure functions without Angular: ui-kit/tests load this file with Node type stripping.

const EMPTY = "—";
const VN_TZ = "Asia/Ho_Chi_Minh";
const groupFormat = new Intl.NumberFormat("vi-VN", { maximumFractionDigits: 0 });

/** Integer VND (contracts: money is integer VND) → "250.000 ₫". null/undefined/NaN → "—". */
export function formatVnd(value: number | string | null | undefined): string {
  if (value === null || value === undefined || value === "") return EMPTY;
  const n = typeof value === "string" ? Number(value) : value;
  if (!Number.isFinite(n)) return EMPTY;
  return (n < 0 ? "-" : "") + groupFormat.format(Math.abs(Math.round(n))) + " ₫";
}

const partsFormat = new Intl.DateTimeFormat("en-GB", {
  timeZone: VN_TZ,
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
  second: "2-digit",
  hourCycle: "h23",
});

function vnParts(value: string | number | Date | null | undefined): Record<string, string> | null {
  if (value === null || value === undefined || value === "") return null;
  const d = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(d.getTime())) return null;
  const out: Record<string, string> = {};
  for (const p of partsFormat.formatToParts(d)) out[p.type] = p.value;
  return out;
}

/** UTC instant (ISO "…Z") → "dd/MM/yyyy HH:mm" in Vietnam time. withSeconds adds ":ss". */
export function formatVnDateTime(
  value: string | number | Date | null | undefined,
  withSeconds = false,
): string {
  const p = vnParts(value);
  if (!p) return EMPTY;
  const time = `${p["hour"]}:${p["minute"]}` + (withSeconds ? `:${p["second"]}` : "");
  return `${p["day"]}/${p["month"]}/${p["year"]} ${time}`;
}

/** → "dd/MM/yyyy" in Vietnam time. */
export function formatVnDate(value: string | number | Date | null | undefined): string {
  const p = vnParts(value);
  return p ? `${p["day"]}/${p["month"]}/${p["year"]}` : EMPTY;
}

const MASK = "•";

/** Bank account / card: keep the last 4 digits. "0123456789" → "••••••6789". */
export function maskAccount(value: string | null | undefined): string {
  if (!value) return EMPTY;
  const s = value.replace(/\s+/g, "");
  if (s.length <= 4) return MASK.repeat(s.length);
  return MASK.repeat(s.length - 4) + s.slice(-4);
}

/** Phone: keep the prefix (+84 / 0 + 2 digits) and the last 3 digits. "0901234567" → "090••••567". */
export function maskPhone(value: string | null | undefined): string {
  if (!value) return EMPTY;
  const s = value.replace(/[\s.-]/g, "");
  const head = s.startsWith("+") ? s.slice(0, 3) + " " + s.slice(3, 5) : s.slice(0, 3);
  const headLen = s.startsWith("+") ? 5 : 3;
  if (s.length <= headLen + 3) return MASK.repeat(Math.max(s.length - 3, 0)) + s.slice(-3);
  return head + MASK.repeat(s.length - headLen - 3) + s.slice(-3);
}

/** Email: keep the first 2 characters of the name and the domain. "nguyenvana@gmail.com" → "ng••••••@gmail.com". */
export function maskEmail(value: string | null | undefined): string {
  if (!value) return EMPTY;
  const at = value.lastIndexOf("@");
  if (at <= 0) return maskAccount(value);
  const name = value.slice(0, at);
  const keep = name.length <= 2 ? 1 : 2;
  return name.slice(0, keep) + MASK.repeat(Math.max(name.length - keep, 3)) + value.slice(at);
}

export type MaskKind = "account" | "phone" | "email";

export function mask(value: string | null | undefined, kind: MaskKind): string {
  return kind === "phone" ? maskPhone(value) : kind === "email" ? maskEmail(value) : maskAccount(value);
}
