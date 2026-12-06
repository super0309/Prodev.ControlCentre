// Enum value → Vietnamese label + colour tone, one table per domain (16 PF-05 item 7).
// Domains marked CONTRACT follow AIContract/contracts/v1 (common.schema.json) exactly.
// Domains marked DRAFT have no contract enum yet: the owning app replaces them with
// registerStatusDomain() when its API publishes the enum, and tells A-PF to update this file.

export type Tone = "success" | "warning" | "error" | "info" | "neutral";
export interface StatusInfo {
  label: string;
  tone: Tone;
}
export type StatusDomain =
  | "order"
  | "paymentAttempt"
  | "fulfillment"
  | "refund"
  | "quote"
  | "configVersion"
  | "invoice"
  | "commission"
  | "entitlement"
  | "feedback";

const domains: Record<string, Record<string, StatusInfo>> = {
  // CONTRACT OrderStatus
  order: {
    PendingPayment: { label: "Chờ thanh toán", tone: "warning" },
    Paid: { label: "Đã thanh toán", tone: "success" },
    Expired: { label: "Hết hạn", tone: "neutral" },
    Cancelled: { label: "Đã hủy", tone: "neutral" },
    Refunded: { label: "Đã hoàn tiền", tone: "info" },
    PartiallyRefunded: { label: "Hoàn tiền một phần", tone: "info" },
  },
  // CONTRACT PaymentAttemptStatus
  paymentAttempt: {
    Created: { label: "Mới tạo", tone: "neutral" },
    Pending: { label: "Đang chờ", tone: "warning" },
    Succeeded: { label: "Thành công", tone: "success" },
    Failed: { label: "Thất bại", tone: "error" },
    Expired: { label: "Hết hạn", tone: "neutral" },
    Cancelled: { label: "Đã hủy", tone: "neutral" },
  },
  // CONTRACT FulfillmentStatus
  fulfillment: {
    None: { label: "Chưa cấp quyền", tone: "warning" },
    Granted: { label: "Đã cấp quyền", tone: "success" },
    Failed: { label: "Cấp quyền lỗi", tone: "error" },
  },
  // CONTRACT RefundStatus
  refund: {
    Requested: { label: "Chờ duyệt", tone: "warning" },
    Approved: { label: "Đã duyệt", tone: "info" },
    Executing: { label: "Đang chi", tone: "info" },
    Completed: { label: "Đã hoàn tiền", tone: "success" },
    Rejected: { label: "Từ chối", tone: "neutral" },
    OnHold: { label: "Tạm giữ", tone: "warning" },
    Failed: { label: "Chi lỗi", tone: "error" },
  },
  // CONTRACT QuoteStatus (picklecup-integration.schema.json)
  quote: {
    Active: { label: "Còn hiệu lực", tone: "success" },
    Expired: { label: "Hết hạn", tone: "neutral" },
    Superseded: { label: "Đã thay thế", tone: "neutral" },
  },
  // 02 sec. E0 / 04 sec. commission policy: Draft → (two-person approval) → Active → Superseded
  configVersion: {
    Draft: { label: "Bản nháp", tone: "neutral" },
    PendingApproval: { label: "Chờ duyệt", tone: "warning" },
    Active: { label: "Đang áp dụng", tone: "success" },
    Superseded: { label: "Đã thay thế", tone: "neutral" },
    Rejected: { label: "Từ chối", tone: "error" },
  },
  // DRAFT (17 BC invoice): no enum in contracts yet
  invoice: {
    Draft: { label: "Nháp", tone: "neutral" },
    Issued: { label: "Đã xuất", tone: "success" },
    Cancelled: { label: "Đã hủy", tone: "neutral" },
    Adjusted: { label: "Đã điều chỉnh", tone: "info" },
    Failed: { label: "Lỗi xuất", tone: "error" },
  },
  // DRAFT (04 sec. commission: Pending → Approved → Paid, reversal on refund)
  commission: {
    Pending: { label: "Chờ duyệt", tone: "warning" },
    Approved: { label: "Đã duyệt", tone: "info" },
    Paid: { label: "Đã chi", tone: "success" },
    Reversed: { label: "Đã thu hồi", tone: "error" },
    Cancelled: { label: "Đã hủy", tone: "neutral" },
  },
  // DRAFT (02 entitlement / SupportGrant)
  entitlement: {
    Active: { label: "Đang hiệu lực", tone: "success" },
    Pending: { label: "Chờ kích hoạt", tone: "warning" },
    Expired: { label: "Hết hạn", tone: "neutral" },
    Revoked: { label: "Đã thu hồi", tone: "error" },
  },
  // DRAFT (PA-09 feedback)
  feedback: {
    New: { label: "Mới", tone: "info" },
    InProgress: { label: "Đang xử lý", tone: "warning" },
    Resolved: { label: "Đã xử lý", tone: "success" },
    Closed: { label: "Đã đóng", tone: "neutral" },
  },
};

/** Unknown values show as-is in grey, so a new enum value never breaks a screen. */
export function statusInfo(domain: StatusDomain | string, value: string | null | undefined): StatusInfo {
  if (!value) return { label: "—", tone: "neutral" };
  return domains[domain]?.[value] ?? { label: value, tone: "neutral" };
}

/** Add or replace a domain (e.g. when an API publishes its enum). */
export function registerStatusDomain(domain: string, map: Record<string, StatusInfo>): void {
  domains[domain] = { ...map };
}

export function statusDomain(domain: string): Readonly<Record<string, StatusInfo>> {
  return domains[domain] ?? {};
}
