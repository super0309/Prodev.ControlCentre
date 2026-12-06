import { Pipe, PipeTransform } from "@angular/core";
import { MaskKind, formatVnDate, formatVnDateTime, formatVnd, mask } from "./format";

/** {{ order.total | vnd }} → "250.000 ₫" */
@Pipe({ name: "vnd" })
export class VndPipe implements PipeTransform {
  transform(value: number | string | null | undefined): string {
    return formatVnd(value);
  }
}

/** {{ order.paidAt | vnDateTime }} → "06/12/2026 17:30" (Vietnam time). {{ x | vnDateTime: 'date' }} or 'seconds'. */
@Pipe({ name: "vnDateTime" })
export class VnDateTimePipe implements PipeTransform {
  transform(value: string | number | Date | null | undefined, mode: "minutes" | "seconds" | "date" = "minutes"): string {
    return mode === "date" ? formatVnDate(value) : formatVnDateTime(value, mode === "seconds");
  }
}

/** {{ account | mask }} (last 4), {{ phone | mask: 'phone' }}, {{ email | mask: 'email' }} */
@Pipe({ name: "mask" })
export class MaskPipe implements PipeTransform {
  transform(value: string | null | undefined, kind: MaskKind = "account"): string {
    return mask(value, kind);
  }
}
