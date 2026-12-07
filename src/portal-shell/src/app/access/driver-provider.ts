// Production sign-in: Microsoft Entra ID, OIDC code + PKCE through MSAL (ADMIN_ACCESS.md, 15 sec.4).
// The fixture build replaces this file with driver-provider.fixture.ts (angular.json fileReplacements).
import { Injectable, Provider, inject } from "@angular/core";
import {
  AccountInfo,
  InteractionRequiredAuthError,
  PublicClientApplication,
} from "@azure/msal-browser";
import { AuthDriver, CONFIG, LoginOption, fetchMe } from "./driver";
import { AppEntry, MeResponse } from "@prodev/ui-kit";

const GUID = /^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i;
const REDIRECT_AT = "shell.entra.redirectAt";

@Injectable()
class EntraDriver extends AuthDriver {
  readonly mode = "entra" as const;
  private readonly cfg = inject(CONFIG);
  private msal?: PublicClientApplication;

  async initialize() {
    const { tenantId, clientId, scopes } = this.cfg;
    if (!GUID.test(tenantId) || !GUID.test(clientId) || !Object.values(scopes).some(Boolean)) {
      this.configProblem =
        "Chưa cấu hình Entra ID (tenantId, clientId, scopes trong config.json). Liên hệ quản trị hệ thống.";
      return;
    }
    this.msal = new PublicClientApplication({
      auth: {
        clientId,
        authority: "https://login.microsoftonline.com/" + tenantId,
        redirectUri: location.origin + "/",
        postLogoutRedirectUri: location.origin + "/",
        navigateToLoginRequestUrl: false,
      },
      // ADMIN_ACCESS.md: MSAL dung sessionStorage, khong cache tu viet.
      cache: { cacheLocation: "sessionStorage" },
    });
    await this.msal.initialize();
    const result = await this.msal.handleRedirectPromise();
    if (result?.account) {
      this.msal.setActiveAccount(result.account);
      sessionStorage.removeItem(REDIRECT_AT);
    }
    const accounts = this.msal.getAllAccounts();
    if (!this.msal.getActiveAccount() && accounts.length === 1) this.msal.setActiveAccount(accounts[0]);
  }

  private account(): AccountInfo | null {
    return this.msal?.getActiveAccount() ?? null;
  }

  signedIn() {
    return !!this.account();
  }

  accountName() {
    const a = this.account();
    return a?.name || a?.username || "";
  }

  loginOptions(): LoginOption[] {
    return [{ id: "entra", label: "Đăng nhập bằng tài khoản Microsoft công ty", group: "" }];
  }

  private scopeList(): string[] {
    return Object.values(this.cfg.scopes).filter(Boolean);
  }

  async login(_optionId: string, forcePrompt: boolean) {
    if (!this.msal) return;
    const [first, ...rest] = this.scopeList();
    await this.msal.loginRedirect({
      scopes: [first],
      // Consent for the three admin APIs in one round trip; tokens are still requested per API.
      extraScopesToConsent: rest,
      ...(forcePrompt ? { prompt: "login", maxAge: 0 } : {}),
    });
  }

  private async token(scope: string, forceRefresh: boolean): Promise<string | null> {
    const account = this.account();
    if (!this.msal || !account) return null;
    try {
      const r = await this.msal.acquireTokenSilent({ scopes: [scope], account, forceRefresh });
      return r.accessToken;
    } catch (e) {
      // One controlled interactive round trip, then report the tile as unavailable instead of looping.
      const last = Number(sessionStorage.getItem(REDIRECT_AT));
      if (e instanceof InteractionRequiredAuthError && Date.now() - last > 90_000) {
        sessionStorage.setItem(REDIRECT_AT, String(Date.now()));
        await this.msal.acquireTokenRedirect({ scopes: [scope], account });
      }
      return null;
    }
  }

  async callMe(app: AppEntry): Promise<MeResponse> {
    const scope = this.cfg.scopes[app.code];
    if (!scope)
      return { status: 0, body: { code: "SCOPE_NOT_CONFIGURED" }, correlationId: "" };
    let token = await this.token(scope, false);
    if (!token) return { status: 0, body: { code: "TOKEN_UNAVAILABLE" }, correlationId: "" };
    let res = await fetchMe(app.meUrl, "Bearer " + token);
    const code = (res.body as { code?: unknown } | null)?.code;
    if (res.status === 401 && code !== "REAUTH_REQUIRED") {
      // ADMIN_ACCESS.md: 401 counts only after one token refresh.
      token = await this.token(scope, true);
      if (token) res = await fetchMe(app.meUrl, "Bearer " + token);
    }
    return res;
  }

  matches(oid: string, tid: string) {
    const a = this.account();
    return (
      !!a &&
      a.localAccountId.toLowerCase() === oid.toLowerCase() &&
      a.tenantId.toLowerCase() === tid.toLowerCase()
    );
  }

  async clearLocal() {
    await this.msal?.clearCache();
  }

  async logout() {
    if (!this.msal) return;
    await this.msal.logoutRedirect({ account: this.account() });
  }
}

export const driverProviders: Provider[] = [{ provide: AuthDriver, useClass: EntraDriver }];
