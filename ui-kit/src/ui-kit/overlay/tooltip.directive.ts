import { Overlay, OverlayRef } from "@angular/cdk/overlay";
import { ComponentPortal } from "@angular/cdk/portal";
import { Component, Directive, ElementRef, OnDestroy, inject, input, signal } from "@angular/core";

let nextId = 0;

@Component({
  selector: "ui-tooltip-panel",
  template: `<div role="tooltip" [id]="id()" class="max-w-xs rounded-lg bg-gray-900 px-2.5 py-1.5 text-xs text-white shadow-theme-lg dark:bg-gray-700">{{ text() }}</div>`,
})
class TooltipPanel {
  readonly text = signal("");
  readonly id = signal("");
}

/** <button uiTooltip="Xuất file Excel từ máy chủ">…</button>. Shows on hover and keyboard focus. */
@Directive({
  selector: "[uiTooltip]",
  host: {
    "(mouseenter)": "show()",
    "(mouseleave)": "hide()",
    "(focusin)": "show()",
    "(focusout)": "hide()",
    "(keydown.escape)": "hide()",
    "[attr.aria-describedby]": "ref ? id : null",
  },
})
export class Tooltip implements OnDestroy {
  readonly uiTooltip = input.required<string>();
  readonly tooltipPosition = input<"top" | "bottom">("top");
  private readonly overlay = inject(Overlay);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  protected readonly id = "ui-tooltip-" + nextId++;
  protected ref: OverlayRef | null = null;

  show() {
    if (this.ref || !this.uiTooltip()) return;
    const top = { originX: "center", originY: "top", overlayX: "center", overlayY: "bottom", offsetY: -6 } as const;
    const bottom = { originX: "center", originY: "bottom", overlayX: "center", overlayY: "top", offsetY: 6 } as const;
    this.ref = this.overlay.create({
      positionStrategy: this.overlay
        .position()
        .flexibleConnectedTo(this.host)
        .withPositions(this.tooltipPosition() === "top" ? [top, bottom] : [bottom, top])
        .withViewportMargin(8),
      scrollStrategy: this.overlay.scrollStrategies.close(),
    });
    const panel = this.ref.attach(new ComponentPortal(TooltipPanel)).instance;
    panel.text.set(this.uiTooltip());
    panel.id.set(this.id);
  }

  hide() {
    this.ref?.dispose();
    this.ref = null;
  }

  ngOnDestroy() {
    this.hide();
  }
}
