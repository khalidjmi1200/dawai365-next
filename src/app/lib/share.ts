import crypto from "crypto";

const ENC = "base64url"; // Node 18+ supports this natively

export type SharePayload = {
  s: string;        // slug (required)
  v?: string;       // variantId (optional)
  u?: string;       // customerId (optional)
  t: number;        // issued at (ms)
};

function getSecret() {
  const key = process.env.SHARE_SECRET;
  if (!key) throw new Error("SHARE_SECRET missing");
  return key;
}

export function signPayload(p: SharePayload) {
  const json = JSON.stringify(p);
  const data = Buffer.from(json).toString(ENC);
  const sig = crypto.createHmac("sha256", getSecret())
    .update(data)
    .digest(ENC);
  return `${data}.${sig}`;
}

export function verifyCode(code: string, maxAgeMs = 1000 * 60 * 60 * 24 * 30 /* 30d */) {
  const [data, sig] = code.split(".");
  if (!data || !sig) return { ok: false as const };
  const expected = crypto.createHmac("sha256", getSecret()).update(data).digest(ENC);
  if (!crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expected))) {
    return { ok: false as const };
  }
  const json = Buffer.from(data, ENC).toString("utf8");
  const payload = JSON.parse(json) as SharePayload;
  if (Date.now() - payload.t > maxAgeMs) return { ok: false as const }; // optional expiry
  return { ok: true as const, payload };
}
