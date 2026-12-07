// Kiểm hợp đồng nghiệp vụ v1 (PF-01B). Chạy: node tools/validate.mjs [đường dẫn v1]
// Thoát mã 1 nếu có lỗi. Không cần mạng.
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { join, dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createHmac } from 'node:crypto';
import Ajv2020 from 'ajv/dist/2020.js';
import addFormats from 'ajv-formats';
import YAML from 'yaml';

const here = dirname(fileURLToPath(import.meta.url));
const v1 = resolve(process.argv[2] ?? join(here, '..', 'v1'));
const BASE = 'https://contracts.prodev.vn/v1/';
const errors = [];
const fail = (msg) => errors.push(msg);
const readJson = (p) => JSON.parse(readFileSync(p, 'utf8'));
const sum = (xs, f) => xs.reduce((a, x) => a + f(x), 0);
const stable = (o) => JSON.stringify(o, (k, v) => (v && typeof v === 'object' && !Array.isArray(v) ? Object.fromEntries(Object.entries(v).sort()) : v));

// 1. Nạp schema
const ajv = new Ajv2020({ allErrors: true, strict: true, strictTypes: false, strictRequired: false, allowUnionTypes: true });
addFormats(ajv);
const schemaFiles = ['schemas', 'events'].flatMap((d) =>
  readdirSync(join(v1, d)).filter((f) => f.endsWith('.json')).map((f) => `${d}/${f}`));
for (const rel of schemaFiles) {
  const s = readJson(join(v1, rel));
  if (s.$id !== BASE + rel) fail(`${rel}: $id phải là ${BASE + rel}`);
  ajv.addSchema(s);
}
const getValidator = (ref) => {
  const v = ajv.getSchema(BASE + ref);
  if (!v) throw new Error(`Không resolve được schema ${ref}`);
  return v;
};
for (const rel of schemaFiles) {
  try {
    getValidator(rel);
    const defs = readJson(join(v1, rel)).$defs ?? {};
    for (const name of Object.keys(defs)) getValidator(`${rel}#/$defs/${name}`);
  } catch (e) { fail(`${rel}: ${e.message}`); }
}

// 2. Ví dụ theo manifest
const manifest = readJson(join(v1, 'examples', 'manifest.json'));
const examples = new Map();
const coveredValid = new Set();
for (const ex of manifest.examples) {
  const path = join(v1, 'examples', ex.file);
  if (!existsSync(path)) { fail(`Thiếu file mẫu ${ex.file}`); continue; }
  const data = readJson(path);
  examples.set(ex.file, data);
  let validate;
  try { validate = getValidator(ex.schema); } catch (e) { fail(`${ex.file}: ${e.message}`); continue; }
  const ok = validate(data);
  if (ex.valid && !ok) fail(`${ex.file} phải hợp lệ theo ${ex.schema}: ${ajv.errorsText(validate.errors)}`);
  if (!ex.valid && ok) fail(`${ex.file} là mẫu sai nhưng schema ${ex.schema} lại chấp nhận`);
  if (ex.valid) coveredValid.add(ex.schema);
}
const listed = new Set(manifest.examples.map((e) => e.file));
for (const d of ['business', 'invalid']) {
  for (const f of readdirSync(join(v1, 'examples', d))) {
    if (!listed.has(`${d}/${f}`)) fail(`examples/${d}/${f} chưa khai báo trong manifest.json`);
  }
}

// 3. Quy tắc nghiệp vụ không biểu diễn được bằng JSON Schema (13 §4.1 lớp 1, §5.2)
const checkAmounts = (name, o) => {
  if (!o || !Array.isArray(o.items) || o.total === undefined) return;
  for (const [i, it] of o.items.entries()) {
    if (it.unitPrice !== undefined && it.unitPrice * it.quantity !== it.lineTotal) fail(`${name}: items[${i}].lineTotal ≠ unitPrice × quantity`);
  }
  if (sum(o.discounts ?? [], (d) => d.amount) !== o.discount) fail(`${name}: discount ≠ Σ discounts[].amount`);
  if (sum(o.items, (it) => it.lineTotal) - o.discount !== o.total) fail(`${name}: Σ lineTotal − discount ≠ total`);
  if (!(o.total > 0)) fail(`${name}: total phải > 0`);
  if (o.paidAmount !== undefined && o.status === 'Paid' && o.paidAmount < o.total) fail(`${name}: Paid nhưng paidAmount < total`);
};
for (const [file, data] of examples) {
  if (file.startsWith('invalid/')) continue;
  const body = data.eventType ? data.data : data;
  checkAmounts(file, body);
  if (data.eventType === 'OrderPaid' && body.paidAmount < body.total) fail(`${file}: OrderPaid phải thu đủ total`);
  if (data.eventType === 'RefundCompleted' && sum(body.orders, (o) => o.refundedAmount) !== body.totalRefunded) fail(`${file}: totalRefunded ≠ Σ orders[].refundedAmount`);
  if (data.eventType === 'RefundCompleted' && data.aggregateId !== body.rootOrderId) fail(`${file}: aggregateId phải bằng rootOrderId`);
  if (data.eventType && data.eventType !== 'RefundCompleted' && data.aggregateId !== body.orderId) fail(`${file}: aggregateId phải bằng data.orderId`);
  if (data.eventType && data.data?.buyer && data.eventType !== 'OrderCreated' && Object.keys(data.data.buyer).some((k) => k !== 'productUserId')) fail(`${file}: chỉ OrderCreated được mang PII người mua (13 §8)`);
}

// 4. Lớp 3: báo giá mẫu phải khớp đơn mẫu tương ứng (13 §4.1)
{
  const q = examples.get('business/quote-view.active.json');
  const o = examples.get('business/create-order.new-with-referral.request.json');
  if (q && o) {
    const pairs = [
      ['tournamentId', q.tournamentId, o.source.refId], ['orderType', q.orderType, o.orderType],
      ['parentOrderId', q.parentOrderId ?? null, o.parentOrderId ?? null], ['priceListVersionId', q.priceListVersionId, o.quote.priceListVersionId],
      ['items', stable(q.items), stable(o.items)], ['discount', q.discount, o.discount], ['discounts', stable(q.discounts), stable(o.discounts)],
      ['total', q.total, o.total], ['expiresAt', q.expiresAt, o.quote.expiresAt], ['quoteId', q.quoteId, o.quote.quoteId]];
    for (const [f, a, b] of pairs) if (a !== b) fail(`quote-view.active.json lệch create-order.new-with-referral ở ${f}`);
  }
}

// 5. OpenAPI: phiên bản, endpoint bắt buộc, $ref tới schema phải resolve và có mẫu hợp lệ
const version = readFileSync(join(v1, 'VERSION'), 'utf8').trim();
const required = {
  'billing-service.yaml': ['post /v1/orders', 'get /v1/orders', 'get /v1/orders/{orderId}', 'post /v1/orders/{orderId}/payment-attempts', 'post /v1/orders/{orderId}/fulfillment', 'post /v1/refunds', 'get /v1/events'],
  'picklecup-integration.yaml': ['get /integration/billing/quotes/{quoteId}', 'post /integration/billing/quotes/{quoteId}/revalidate', 'post /integration/billing/events'],
  'sales-service.yaml': ['get /v1/referrals/{code}', 'post /integration/billing/events'],
};
const bodyRefs = new Set();
for (const [file, ops] of Object.entries(required)) {
  const doc = YAML.parse(readFileSync(join(v1, 'openapi', file), 'utf8'));
  if (doc.info?.version !== version) fail(`${file}: info.version ${doc.info?.version} ≠ VERSION ${version}`);
  for (const op of ops) {
    const [method, path] = op.split(' ');
    const o = doc.paths?.[path]?.[method];
    if (!o) { fail(`${file}: thiếu ${op}`); continue; }
    if (!o.operationId) fail(`${file}: ${op} thiếu operationId`);
    for (const code of Object.keys(o.responses ?? {})) {
      const r = o.responses[code];
      if (r.$ref) continue;
      const ref = r.content?.['application/json']?.schema?.$ref;
      if (ref && code.startsWith('2')) bodyRefs.add(ref);
    }
    const reqRef = o.requestBody?.content?.['application/json']?.schema?.$ref;
    if (reqRef) bodyRefs.add(reqRef);
    const isWrite = method === 'post' && !path.endsWith('/events') && !path.endsWith('/revalidate') && !path.endsWith('/fulfillment');
    const hasIdem = (o.parameters ?? []).some((p) => p.$ref === '#/components/parameters/IdempotencyKey');
    if (file === 'billing-service.yaml' && isWrite && !hasIdem) fail(`${file}: ${op} phải có Idempotency-Key (15 §4.2)`);
  }
  const text = readFileSync(join(v1, 'openapi', file), 'utf8');
  for (const m of text.matchAll(/\$ref: '\.\.\/([^']+)'/g)) {
    try { getValidator(m[1]); } catch (e) { fail(`${file}: ${e.message}`); }
  }
}
for (const ref of bodyRefs) {
  const norm = ref.replace(/^\.\.\//, '');
  const coveredBy = norm === 'events/any-event.schema.json'
    ? ['OrderCreated', 'OrderPaid', 'OrderExpired', 'OrderCancelled', 'RefundCompleted'].every((n) => coveredValid.has(`events/${n}.v1.schema.json`))
    : coveredValid.has(norm);
  if (!coveredBy) fail(`Chưa có mẫu hợp lệ cho ${norm}`);
}

// 6. Vector HMAC (hmac.md)
const vectors = readJson(join(v1, 'examples', 'hmac-vectors.json'));
for (const v of vectors.vectors) {
  const body = Buffer.from(v.bodyUtf8, 'utf8');
  const sig = (secret) => createHmac('sha256', Buffer.from(secret, 'utf8')).update(Buffer.concat([Buffer.from(`${v.t}.`, 'utf8'), body])).digest('hex');
  const expected = `t=${v.t},v1=${sig(v.secret)}` + (v.secondarySecret ? `,v1=${sig(v.secondarySecret)}` : '');
  if (expected !== v.expectedHeader) fail(`HMAC vector ${v.name}: tính lại ra ${expected}`);
}

// 7. Phiên bản thống nhất
const changelog = readFileSync(join(v1, 'CHANGELOG.md'), 'utf8');
if (!changelog.includes(`## ${version}`)) fail(`CHANGELOG.md thiếu mục ## ${version}`);

if (errors.length) {
  console.error(`Business contract ${version}: ${errors.length} lỗi`);
  for (const e of errors) console.error(' - ' + e);
  process.exit(1);
}
console.log(`Business contract ${version} OK: ${schemaFiles.length} schema files, ${manifest.examples.length} examples (${manifest.examples.filter((e) => !e.valid).length} invalid đúng như mong đợi), ${Object.values(required).flat().length} operations, ${vectors.vectors.length} HMAC vectors.`);
