import { Injectable, signal } from "@angular/core";

/** Light/dark, same localStorage keys as the TailAdmin ThemeService so every admin app on the host agrees. */
@Injectable({ providedIn: "root" })
export class Theme {
  readonly dark = signal(false);

  constructor() {
    const saved = localStorage.getItem("theme-mode") ?? localStorage.getItem("theme");
    const dark =
      saved === "dark" || (saved === "auto" && window.matchMedia("(prefers-color-scheme: dark)").matches);
    this.apply(dark);
  }

  toggle() {
    const mode = this.dark() ? "light" : "dark";
    localStorage.setItem("theme-mode", mode);
    localStorage.setItem("theme", mode);
    this.apply(mode === "dark");
  }

  private apply(dark: boolean) {
    this.dark.set(dark);
    const root = document.documentElement;
    root.classList.toggle("dark", dark);
    root.dataset["theme"] = dark ? "dark" : "light";
    root.style.colorScheme = dark ? "dark" : "light";
  }
}
