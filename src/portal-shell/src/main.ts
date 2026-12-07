import { Component, inject, provideAppInitializer, provideZoneChangeDetection } from "@angular/core";
import { bootstrapApplication } from "@angular/platform-browser";
import { CanActivateFn, Router, RouterOutlet, Routes, provideRouter } from "@angular/router";
import { AuthDriver, CONFIG, RuntimeConfig } from "./app/access/driver";
import { driverProviders } from "./app/access/driver-provider";
import { HomePage } from "./app/pages/home.page";
import { LoginPage } from "./app/pages/login.page";
import { Theme } from "./app/layout/theme";
import { DEMO_ROUTES } from "./app/demo/demo-routes";
import { ToastHost } from "@prodev/ui-kit";

const signedIn: CanActivateFn = () =>
  inject(AuthDriver).signedIn() || inject(Router).parseUrl("/dang-nhap");
const signedOut: CanActivateFn = () => !inject(AuthDriver).signedIn() || inject(Router).parseUrl("/");

const routes: Routes = [
  { path: "", component: HomePage, canActivate: [signedIn], title: "Ứng dụng · PRODEV Control Centre" },
  { path: "dang-nhap", component: LoginPage, canActivate: [signedOut], title: "Đăng nhập · PRODEV Control Centre" },
  ...DEMO_ROUTES,
  { path: "**", redirectTo: "" },
];

@Component({ selector: "app-root", imports: [RouterOutlet, ToastHost], template: "<router-outlet /><ui-toast-host />" })
class App {
  constructor() {
    inject(Theme); // apply the saved light/dark mode before the first paint
  }
}

async function loadConfig(): Promise<RuntimeConfig> {
  const fallback: RuntimeConfig = { tenantId: "", clientId: "", scopes: {}, idleMinutes: 30 };
  try {
    const res = await fetch(new URL("config.json", document.baseURI), {
      cache: "no-store",
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) return fallback;
    const raw = await res.json();
    const scopes: Record<string, string> = {};
    for (const [k, v] of Object.entries(raw?.scopes ?? {})) if (typeof v === "string") scopes[k] = v.trim();
    return {
      tenantId: String(raw?.tenantId ?? "").trim(),
      clientId: String(raw?.clientId ?? "").trim(),
      scopes,
      idleMinutes: Number.isFinite(raw?.idleMinutes) && raw.idleMinutes > 0 ? raw.idleMinutes : 30,
    };
  } catch {
    return fallback; // the sign-in page reports the missing Entra configuration
  }
}

async function start() {
  const config = await loadConfig();
  await bootstrapApplication(App, {
    providers: [
      { provide: CONFIG, useValue: config },
      ...driverProviders,
      provideZoneChangeDetection(),
      provideRouter(routes),
      provideAppInitializer(() => inject(AuthDriver).initialize()),
    ],
  });
}

// MSAL handles silent responses in hidden frames; never boot the Shell there.
if (window.self === window.top) void start();
