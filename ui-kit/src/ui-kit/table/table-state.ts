// Pure state of DataTable and Pagination. No Angular: tested with node --test.
// The server pages, sorts, filters and exports; the table only builds the query (15 sec.4.2 list APIs).

export type SortDir = "asc" | "desc";
export interface Sort {
  key: string;
  dir: SortDir;
}

/** What the page sends to the list API. Undefined fields are left out of the query string. */
export interface TableQuery {
  /** Cursor paging: opaque nextCursor of the previous response. */
  cursor?: string;
  /** Page paging: 1-based. */
  page?: number;
  pageSize: number;
  /** "createdAt" or "-createdAt" (descending). */
  sort?: string;
  q?: string;
  filters: Record<string, string>;
}

/** Header click: none → asc → desc → none. Another column starts at asc. */
export function nextSort(current: Sort | null, key: string): Sort | null {
  if (!current || current.key !== key) return { key, dir: "asc" };
  return current.dir === "asc" ? { key, dir: "desc" } : null;
}

export function sortParam(sort: Sort | null): string | undefined {
  return sort ? (sort.dir === "desc" ? "-" : "") + sort.key : undefined;
}

/** Query string for HttpClient params or URLSearchParams. Empty filters are dropped. */
export function toParams(q: TableQuery): Record<string, string> {
  const out: Record<string, string> = { pageSize: String(q.pageSize) };
  if (q.cursor) out["cursor"] = q.cursor;
  if (q.page && !q.cursor) out["page"] = String(q.page);
  if (q.sort) out["sort"] = q.sort;
  if (q.q?.trim()) out["q"] = q.q.trim();
  for (const [k, v] of Object.entries(q.filters)) if (v !== "" && v != null) out[k] = v;
  return out;
}

/** Cursor history so "Trang trước" works with forward-only cursors. Index 0 = first page (no cursor). */
export class CursorTrail {
  private stack: (string | undefined)[] = [undefined];
  get index() {
    return this.stack.length - 1;
  }
  get current() {
    return this.stack[this.stack.length - 1];
  }
  get hasPrevious() {
    return this.stack.length > 1;
  }
  next(nextCursor: string) {
    this.stack.push(nextCursor);
    return nextCursor;
  }
  previous() {
    if (this.stack.length > 1) this.stack.pop();
    return this.current;
  }
  reset() {
    this.stack = [undefined];
  }
}

/** Selection by row key; survives paging so bulk actions can span pages. */
export function toggleKey(selected: ReadonlySet<string>, key: string): Set<string> {
  const s = new Set(selected);
  if (s.has(key)) s.delete(key);
  else s.add(key);
  return s;
}

export function toggleAll(selected: ReadonlySet<string>, pageKeys: string[]): Set<string> {
  const s = new Set(selected);
  const all = pageKeys.length > 0 && pageKeys.every((k) => s.has(k));
  for (const k of pageKeys) {
    if (all) s.delete(k);
    else s.add(k);
  }
  return s;
}

export function pageCheckState(selected: ReadonlySet<string>, pageKeys: string[]): "none" | "some" | "all" {
  const n = pageKeys.filter((k) => selected.has(k)).length;
  return n === 0 ? "none" : n === pageKeys.length ? "all" : "some";
}

/** Page buttons: [1, "…", 4, 5, 6, "…", 20]. Always first, last, current ±1. */
export function pageItems(current: number, totalPages: number): (number | "…")[] {
  if (totalPages <= 7) return Array.from({ length: totalPages }, (_, i) => i + 1);
  const set = new Set([1, totalPages, current - 1, current, current + 1]);
  if (current <= 3) [2, 3, 4].forEach((n) => set.add(n));
  if (current >= totalPages - 2) [totalPages - 3, totalPages - 2, totalPages - 1].forEach((n) => set.add(n));
  const pages = [...set].filter((n) => n >= 1 && n <= totalPages).sort((a, b) => a - b);
  const out: (number | "…")[] = [];
  pages.forEach((n, i) => {
    if (i && n - pages[i - 1] > 1) out.push("…");
    out.push(n);
  });
  return out;
}

export function totalPages(total: number, pageSize: number): number {
  return Math.max(1, Math.ceil(total / Math.max(1, pageSize)));
}
