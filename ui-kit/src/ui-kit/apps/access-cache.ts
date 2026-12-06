// Short-lived record of which admin apps the signed-in user may open (19 sec.3.3, ADMIN_ACCESS.md step 3).
// The Shell writes it after checking every /me; each app adds itself after its own /me succeeds.
// Same origin ({ADMIN_HOST}) and same tab, so sessionStorage is shared between the four apps.
// Bound to oid + tid: another account, sign out or an old record means "unknown", never "allowed".
// Pure (storage injected): tested with node --test.

export type CachedState = "enabled" | "unavailable";
export interface AppAccessRecord {
  v: 1;
  oid: string;
  tid: string;
  at: number;
  apps: Record<string, CachedState>;
}
export interface KeyValueStore {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

export const APP_ACCESS_KEY = "prodev.appAccess";
export const APP_ACCESS_TTL_MS = 5 * 60_000;

const store = (s?: KeyValueStore): KeyValueStore => s ?? globalThis.sessionStorage;
const same = (a: string, b: string) => a.toLowerCase() === b.toLowerCase();

export function readAppAccess(
  who: { oid: string; tid: string },
  now = Date.now(),
  s?: KeyValueStore,
): AppAccessRecord | null {
  let rec: AppAccessRecord;
  try {
    rec = JSON.parse(store(s).getItem(APP_ACCESS_KEY) ?? "null");
  } catch {
    return null;
  }
  if (!rec || rec.v !== 1 || typeof rec.apps !== "object") return null;
  if (!same(rec.oid, who.oid) || !same(rec.tid, who.tid)) return null;
  if (!(now - rec.at >= 0 && now - rec.at < APP_ACCESS_TTL_MS)) return null;
  return rec;
}

/** Shell: full result of the three /me calls. Hidden apps are simply absent. */
export function writeAppAccess(
  who: { oid: string; tid: string },
  apps: Record<string, CachedState>,
  now = Date.now(),
  s?: KeyValueStore,
): void {
  const rec: AppAccessRecord = { v: 1, oid: who.oid, tid: who.tid, at: now, apps };
  store(s).setItem(APP_ACCESS_KEY, JSON.stringify(rec));
}

/**
 * An app whose own /me just returned 200: keep the Shell's record for the same user (refreshing
 * the time is NOT done, other apps' results are not re-checked), or start a new one with only itself.
 */
export function markAppEnabled(
  who: { oid: string; tid: string },
  appCode: string,
  now = Date.now(),
  s?: KeyValueStore,
): void {
  const rec = readAppAccess(who, now, s);
  if (rec) {
    rec.apps[appCode] = "enabled";
    store(s).setItem(APP_ACCESS_KEY, JSON.stringify(rec));
  } else {
    writeAppAccess(who, { [appCode]: "enabled" }, now, s);
  }
}

/** Sign out, idle timeout, account change. */
export function clearAppAccess(s?: KeyValueStore): void {
  store(s).removeItem(APP_ACCESS_KEY);
}
