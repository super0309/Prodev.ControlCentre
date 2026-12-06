// Problem Details (RFC 9457 + code + correlationId, 15 sec.4.2) → what a screen shows.
// Pure: accepts Angular's HttpErrorResponse, a fetch result, or anything thrown.

export interface Problem {
  status: number; // 0 = network error / timeout
  code: string;
  title: string;
  detail: string;
  correlationId: string;
  /** Vietnamese sentence for a toast or dialog. */
  message: string;
}

// Codes of contracts/v1 common.schema.json ErrorCode, plus REAUTH_REQUIRED and FORBIDDEN of the admin APIs.
const messages: Record<string, string> = {
  REAUTH_REQUIRED: "Thao tác này cần đăng nhập lại.",
  UNAUTHORIZED: "Phiên đăng nhập đã hết. Vui lòng đăng nhập lại.",
  FORBIDDEN: "Bạn không có quyền thực hiện thao tác này.",
  FORBIDDEN_PRODUCT: "Bạn không có quyền với sản phẩm này.",
  VALIDATION_FAILED: "Dữ liệu chưa hợp lệ. Vui lòng kiểm tra lại.",
  IDEMPOTENCY_CONFLICT: "Yêu cầu này đã được gửi với nội dung khác.",
  ORDER_NOT_FOUND: "Không tìm thấy đơn hàng.",
  ORDER_STATE_CONFLICT: "Trạng thái đơn đã thay đổi. Tải lại rồi thử lại.",
  QUOTE_NOT_FOUND: "Không tìm thấy báo giá.",
  QUOTE_EXPIRED: "Báo giá đã hết hạn.",
  QUOTE_MISMATCH: "Báo giá không khớp với đơn.",
  QUOTE_INVALID: "Báo giá không hợp lệ.",
  QUOTE_VERIFY_UNAVAILABLE: "Chưa kiểm tra được báo giá. Vui lòng thử lại sau.",
  AMOUNT_MISMATCH: "Số tiền không khớp.",
  PARENT_ORDER_INVALID: "Đơn gốc không hợp lệ.",
  REFUND_NOT_ALLOWED: "Đơn này không được hoàn tiền.",
  PROVIDER_UNAVAILABLE: "Cổng thanh toán đang gián đoạn. Vui lòng thử lại sau.",
  SIGNATURE_INVALID: "Chữ ký không hợp lệ.",
  INTERNAL: "Hệ thống đang gặp lỗi. Vui lòng thử lại sau.",
};

const byStatus = (status: number): string =>
  status === 0 ? "Không kết nối được máy chủ. Kiểm tra mạng rồi thử lại."
  : status === 401 ? "Phiên đăng nhập đã hết. Vui lòng đăng nhập lại."
  : status === 403 ? messages["FORBIDDEN"]
  : status === 404 ? "Không tìm thấy dữ liệu."
  : status === 409 ? "Dữ liệu đã thay đổi. Tải lại trang rồi thử lại."
  : status === 422 || status === 400 ? messages["VALIDATION_FAILED"]
  : status === 429 ? "Bạn thao tác quá nhanh. Vui lòng thử lại sau ít phút."
  : messages["INTERNAL"];

const str = (v: unknown): string => (typeof v === "string" ? v : "");

export function toProblem(error: unknown, fallbackCorrelationId = ""): Problem {
  const e = (error ?? {}) as Record<string, unknown>;
  const status = typeof e["status"] === "number" ? (e["status"] as number) : 0;
  // HttpErrorResponse keeps the body in .error; a plain Problem object is the body itself.
  const body = (e["error"] && typeof e["error"] === "object" ? e["error"] : e) as Record<string, unknown>;
  const headers = e["headers"] as { get?: (n: string) => string | null } | undefined;
  const code = str(body["code"]);
  const detail = str(body["detail"]);
  return {
    status,
    code,
    title: str(body["title"]),
    detail,
    correlationId: str(body["correlationId"]) || headers?.get?.("X-Correlation-Id") || fallbackCorrelationId,
    // Server detail first when the code has no fixed text (e.g. validation of one field).
    message: messages[code] ?? (detail || byStatus(status)),
  };
}

export function isReauthRequired(error: unknown): boolean {
  const p = toProblem(error);
  return p.status === 401 && p.code === "REAUTH_REQUIRED";
}
