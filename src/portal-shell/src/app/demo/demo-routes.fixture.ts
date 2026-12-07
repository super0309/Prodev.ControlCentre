import { Routes } from "@angular/router";

/** DEV only: ui-kit showcase at /__ui-kit (no sign-in needed). */
export const DEMO_ROUTES: Routes = [
  { path: "__ui-kit", loadComponent: () => import("./ui-kit-demo.page").then((m) => m.UiKitDemoPage), title: "UI kit · DEV" },
];
