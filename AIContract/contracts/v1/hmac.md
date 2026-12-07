# Chữ ký `X-Billing-Signature` (v1)

Áp dụng cho mọi event Billing đẩy tới `POST /integration/billing/events` của PickleCup và Sales (`13` §2, §3.2). Vector kiểm thử: [examples/hmac-vectors.json](examples/hmac-vectors.json).

## Định dạng header

```
X-Billing-Signature: t=<unix giây>,v1=<hex>[,v1=<hex>]
```

- `t`: thời điểm ký, số giây Unix (UTC), 10 chữ số.
- `v1`: HMAC-SHA256, viết hex chữ thường (64 ký tự). Có tối đa **hai** giá trị `v1` khi đang xoay khóa.

## Cách ký (Billing)

1. `signedPayload = UTF8(t) + "." + rawBody`, trong đó `rawBody` là **đúng chuỗi byte** gửi đi trong body (JSON UTF-8, không BOM).
2. `key = UTF8(secret)`.
3. `v1 = lowercase_hex(HMAC_SHA256(key, signedPayload))`.
4. Đang xoay khóa (cấu hình `Webhooks:Billing:Secrets` có 2 phần tử): tính `v1` cho **từng** secret, ghi cả hai, secret mới trước.

`t` nằm trong chuỗi được ký, nên kẻ chặn đường không thể đổi `t` để lách giới hạn 5 phút.

## Cách kiểm (PickleCup, Sales)

1. Đọc `rawBody` **trước khi** parse JSON. Không parse rồi serialize lại để kiểm (sẽ khác byte).
2. Tách header; thiếu `t` hoặc không có `v1` → `401 SIGNATURE_INVALID`.
3. `|now − t| > 300 giây` → `401 SIGNATURE_INVALID`.
4. Với mỗi secret đang cấu hình (1 hoặc 2) và mỗi `v1` trong header: tính chữ ký như trên, so bằng **so sánh thời gian hằng** (`CryptographicOperations.FixedTimeEquals`). Khớp một cặp bất kỳ → hợp lệ.
5. Không khớp → `401 SIGNATURE_INVALID`, ghi log cảnh báo (không ghi secret hay body đầy đủ).
6. Hợp lệ → ghi inbox theo `eventId` rồi trả `202` (`15` §4.6).

## Xoay khóa không gián đoạn

1. Thêm secret mới vào cấu hình bên **nhận** (lúc này bên nhận có 2 secret).
2. Thêm secret mới vào Billing: Billing ký bằng cả hai.
3. Bỏ secret cũ ở Billing, rồi bỏ ở bên nhận.

## Mẫu C#

```csharp
static string Sign(string secret, long t, ReadOnlySpan<byte> rawBody)
{
    var prefix = Encoding.UTF8.GetBytes($"{t}.");
    var payload = new byte[prefix.Length + rawBody.Length];
    prefix.CopyTo(payload, 0);
    rawBody.CopyTo(payload.AsSpan(prefix.Length));
    return Convert.ToHexStringLower(HMACSHA256.HashData(Encoding.UTF8.GetBytes(secret), payload));
}
```

Secret trong vector là **SỐ GIẢ – DEV**, chỉ dùng cho test.
