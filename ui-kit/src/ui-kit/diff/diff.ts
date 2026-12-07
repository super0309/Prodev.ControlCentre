// Field-by-field comparison of two configuration versions (E0 screens, 16 PF-05 item 5). Pure.

export type DiffKind = "changed" | "added" | "removed" | "same";
export interface DiffRow {
  /** "tiers[2].price" */
  path: string;
  kind: DiffKind;
  before: unknown;
  after: unknown;
}

const isObj = (v: unknown): v is Record<string, unknown> =>
  !!v && typeof v === "object" && !Array.isArray(v);

/** Flattens to leaf paths: objects by key, arrays by index ("a.b[0].c"). Empty object/array is a leaf. */
export function flatten(value: unknown, prefix = "", out: Map<string, unknown> = new Map()): Map<string, unknown> {
  if (isObj(value) && Object.keys(value).length) {
    for (const [k, v] of Object.entries(value)) flatten(v, prefix ? `${prefix}.${k}` : k, out);
  } else if (Array.isArray(value) && value.length) {
    value.forEach((v, i) => flatten(v, `${prefix}[${i}]`, out));
  } else {
    out.set(prefix, value);
  }
  return out;
}

function same(a: unknown, b: unknown): boolean {
  return JSON.stringify(a) === JSON.stringify(b);
}

/**
 * Rows in the order of the newer version, removed paths after their neighbours.
 * ignore: paths not to compare (version number, timestamps, author…).
 */
export function diffConfig(before: unknown, after: unknown, ignore: string[] = []): DiffRow[] {
  const a = flatten(before);
  const b = flatten(after);
  const skip = (p: string) => ignore.some((i) => p === i || p.startsWith(i + ".") || p.startsWith(i + "["));
  const rows: DiffRow[] = [];
  for (const [path, v] of b) {
    if (skip(path)) continue;
    if (!a.has(path)) rows.push({ path, kind: "added", before: undefined, after: v });
    else rows.push({ path, kind: same(a.get(path), v) ? "same" : "changed", before: a.get(path), after: v });
  }
  for (const [path, v] of a) {
    if (!skip(path) && !b.has(path)) rows.push({ path, kind: "removed", before: v, after: undefined });
  }
  return rows;
}

export function diffSummary(rows: DiffRow[]): Record<Exclude<DiffKind, "same">, number> {
  return {
    changed: rows.filter((r) => r.kind === "changed").length,
    added: rows.filter((r) => r.kind === "added").length,
    removed: rows.filter((r) => r.kind === "removed").length,
  };
}
