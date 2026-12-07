import { InjectionToken, Type } from "@angular/core";
import { AppEntry, MeResponse } from "@prodev/ui-kit";

/** public/config.json. Values come from the real Entra registrations (no secret: the Shell is a SPA). */
export interface RuntimeConfig {
  tenantId: string;
  clientId: string;
  /** Delegated scope per app code, e.g. "api://<billing-api-app-id>/access_as_user". */
  scopes: Record<string, string>;
  idleMinutes: number;
}
export const CONFIG = new InjectionToken<RuntimeConfig>("Shell runtime config");

export interface LoginOption {
  id: string;
  label: string;
  detail?: string;
  group: string;
}

/** Sign-in mechanism. Production: Microsoft Entra (MSAL). Fixture build: fake users from the contracts. */
export abstract class AuthDriver {
  abstract readonly mode: "entra" | "fixture";
  /** Set when the driver cannot work at all (e.g. Entra config missing). Shown on the sign-in page. */
  configProblem = "";
  /** Fixture build only: its own sign-in panel, so no DEV text ends up in the production bundle. */
  loginPanel: Type<unknown> | null = null;

  abstract initialize(): Promise<void>;
  abstract signedIn(): boolean;
  abstract accountName(): string;
  abstract loginOptions(): LoginOption[];
  /** May leave the page (Entra redirect). */
  abstract login(optionId: string, forcePrompt: boolean): Promise<void>;
  /** GET /me of one app with a token for that app only. Never throws. */
  abstract callMe(app: AppEntry): Promise<MeResponse>;
  /** Does an identity returned by an API belong to the signed-in account? */
  abstract matches(oid: string, tid: string): boolean;
  /** Clears local sign-in state (idle timeout, sign out). */
  abstract clearLocal(): Promise<void>;
  abstract logout(): Promise<void>;
}

const ME_TIMEOUT_MS = 10_000;

/** Shared HTTP call for /me. status 0 = network error or timeout. Token never logged. */
export async function fetchMe(url: string, authorization: string): Promise<MeResponse> {
  const correlationId = crypto.randomUUID();
  try {
    const res = await fetch(url, {
      method: "GET",
      headers: {
        Accept: "application/json, application/problem+json",
        Authorization: authorization,
        "X-Correlation-Id": correlationId,
      },
      cache: "no-store",
      credentials: "omit",
      signal: AbortSignal.timeout(ME_TIMEOUT_MS),
    });
    let body: unknown = null;
    if ((res.headers.get("content-type") ?? "").includes("json")) {
      try {
        body = await res.json();
      } catch {
        body = null;
      }
    }
    return { status: res.status, body, correlationId: res.headers.get("X-Correlation-Id") ?? correlationId };
  } catch {
    return { status: 0, body: null, correlationId };
  }
}
