// Access rules shared by the Portal Shell tiles and the AppSwitcher (contracts/v1/ADMIN_ACCESS.md).
// Pure, no Angular and no runtime imports: ui-kit/tests load this file with Node type stripping.

export interface AppEntry {
  code: string;
  name: string;
  icon: string;
  order: number;
  path: string;
  meUrl: string;
  upstreamMePath: string;
  resource: string;
  roles: string[];
}
export interface AppCatalog {
  version: string;
  apps: AppEntry[];
}
export interface Identity {
  oid: string;
  tid: string;
  displayName: string;
  roles: string[];
}

/** Raw result of one GET /me call. status 0 = network error or timeout. */
export interface MeResponse {
  status: number;
  body: unknown;
  correlationId: string;
}

export type Outcome =
  | { kind: "ok"; identity: Identity }
  | { kind: "denied"; status: number; code: string }
  | { kind: "reauth"; correlationId: string }
  | { kind: "unavailable"; status: number; code: string; correlationId: string };

export type TileState = "checking" | "enabled" | "hidden" | "unavailable";

/** Overall page state, one row per line of the table in ADMIN_ACCESS.md. */
export type Summary =
  | "checking" // still waiting for at least one app
  | "ready" // every app answered, at least one tile is enabled
  | "partial" // some tiles enabled, some apps unavailable (they show disabled)
  | "denied" // all three refused: "Ban chua duoc cap quyen"
  | "error"; // nothing enabled and some app still unknown: temporary error + retry

const GUID = /^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i;

export function isIdentity(value: unknown): value is Identity {
  if (!value || typeof value !== "object") return false;
  const x = value as Partial<Identity>;
  return (
    typeof x.oid === "string" &&
    GUID.test(x.oid) &&
    typeof x.tid === "string" &&
    GUID.test(x.tid) &&
    typeof x.displayName === "string" &&
    x.displayName.trim() !== "" &&
    Array.isArray(x.roles) &&
    x.roles.every((r) => typeof r === "string")
  );
}

function problemField(body: unknown, field: "code" | "correlationId"): string {
  if (body && typeof body === "object" && field in body) {
    const v = (body as Record<string, unknown>)[field];
    if (typeof v === "string") return v;
  }
  return "";
}

/**
 * Turns one /me response into an outcome.
 * - 200 counts only with a valid identity of the signed-in user and a role of this app.
 * - 401 REAUTH_REQUIRED asks for a fresh sign-in; other 401 (after token refresh) and 403 hide the tile.
 * - network error, timeout, 5xx, anything else: the tile is unavailable, the others keep going.
 */
export function classify(
  app: AppEntry,
  res: MeResponse,
  matches: (oid: string, tid: string) => boolean,
): Outcome {
  const correlationId = problemField(res.body, "correlationId") || res.correlationId;
  const code = problemField(res.body, "code");
  if (res.status === 200) {
    if (!isIdentity(res.body))
      return { kind: "unavailable", status: 200, code: "INVALID_ME_RESPONSE", correlationId };
    const id = res.body;
    if (!matches(id.oid, id.tid)) return { kind: "denied", status: 200, code: "IDENTITY_MISMATCH" };
    if (!id.roles.some((r) => app.roles.includes(r)))
      return { kind: "denied", status: 200, code: "NO_APP_ROLE" };
    return { kind: "ok", identity: id };
  }
  if (res.status === 401 && code === "REAUTH_REQUIRED") return { kind: "reauth", correlationId };
  if (res.status === 401 || res.status === 403) return { kind: "denied", status: res.status, code };
  return { kind: "unavailable", status: res.status, code, correlationId };
}

export function tileState(outcome: Outcome | undefined): TileState {
  if (!outcome) return "checking";
  switch (outcome.kind) {
    case "ok":
      return "enabled";
    case "denied":
      return "hidden";
    case "unavailable":
      return "unavailable";
    case "reauth":
      return "checking";
  }
}

export function summarize(states: TileState[]): Summary {
  if (states.some((s) => s === "checking")) return "checking";
  const enabled = states.filter((s) => s === "enabled").length;
  const unavailable = states.filter((s) => s === "unavailable").length;
  if (enabled === 0 && unavailable === 0) return "denied";
  if (enabled === 0) return "error";
  return unavailable ? "partial" : "ready";
}

export function sortedApps(catalog: AppCatalog): AppEntry[] {
  return [...catalog.apps].sort((a, b) => a.order - b.order);
}

// ---------------------------------------------------------------- fixture data (DEV only)

export interface ShellScenario {
  name: string;
  statusByApp: Record<string, number>;
  enabled: string[];
  unavailable: string[];
}
export interface FixtureStaff {
  key: string;
  oid: string;
  tid: string;
  name: string;
  roles: string[];
}
export interface FixtureData {
  contractVersion: string;
  scenarios: ShellScenario[];
  meBodies: Record<string, Identity>;
  tenant: { tid: string; name: string };
  staff: FixtureStaff[];
}

/** What an API would answer for a DevAuth staff member, without calling it. */
export function simulateMe(app: AppEntry, staff: FixtureStaff): MeResponse {
  const roles = staff.roles.filter((r) => app.roles.includes(r));
  if (!roles.length)
    return {
      status: 403,
      body: { status: 403, title: "Forbidden", code: "FORBIDDEN" },
      correlationId: "",
    };
  return {
    status: 200,
    body: { oid: staff.oid, tid: staff.tid, displayName: staff.name, roles },
    correlationId: "",
  };
}

/** DevAuth header value: "Dev " + base64(UTF-8 JSON {oid,tid,name,roles}), same as local/devauth.ps1. */
export function devAuthHeader(staff: FixtureStaff): string {
  const json = JSON.stringify({ oid: staff.oid, tid: staff.tid, name: staff.name, roles: staff.roles });
  let bin = "";
  for (const b of new TextEncoder().encode(json)) bin += String.fromCharCode(b);
  return "Dev " + btoa(bin);
}
