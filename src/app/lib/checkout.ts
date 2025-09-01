// src/app/lib/checkout.ts
export type UIAddress = {
  name?: string;        // "Full Name"
  phone?: string;       // "+91XXXXXXXXXX" or "9XXXXXXXXX"
  email?: string;
  line1: string;
  line2?: string;
  landmark?: string;
  pincode: string;
  city: string;
  state: string;
  country_code?: string; // default "in"
};

export function splitName(name?: string) {
  const n = (name || "").trim();
  if (!n) return { first_name: "", last_name: "" };
  const parts = n.split(/\s+/);
  const first_name = parts.shift() || "";
  const last_name = parts.join(" ");
  return { first_name, last_name };
}

/**
 * Normalize various phone inputs to a consistent +91XXXXXXXXXX form.
 * - If already in 91XXXXXXXXXX or +91XXXXXXXXXX, keep it (ensure leading +).
 * - Otherwise, take the last 10 digits and prefix with +91.
 */
export function normalizePhone(phone?: string) {
  if (!phone) return undefined;

  // Already looks like +91XXXXXXXXXX or 91XXXXXXXXXX
  if (/^\+?91\d{10}$/.test(phone)) {
    return phone.startsWith("+") ? phone : `+${phone}`;
  }

  // Fallback: strip non-digits, take last 10 and prefix +91
  const digits = phone.replace(/\D/g, "");
  const last10 = digits.slice(-10);
  return last10 ? `+91${last10}` : undefined;
}

export function uiToMedusaAddress(a: UIAddress) {
  const { first_name, last_name } = splitName(a.name);
  return {
    first_name,
    last_name,
    address_1: a.line1,
    address_2: a.line2 || a.landmark || undefined,
    city: a.city,
    province: a.state,
    postal_code: a.pincode,
    country_code: (a.country_code || "in").toLowerCase(),
    phone: normalizePhone(a.phone),
  };
}
