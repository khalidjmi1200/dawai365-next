// src/app/account/profile/ProfileClient.tsx
"use client";

import { useAuth } from "../../contexts/auth-context";
import { useAuthModal } from "../../contexts/auth-modal";
import { usePathname } from "next/navigation";
import {
  MailCheck,
  Phone,
  ShieldCheck,
  MapPin,
  FilePlus2,
  Package,
} from "lucide-react";
import { useState } from "react";
import Link from "next/link";

export default function ProfileClient() {
  const { user, status, setReturnTo } = useAuth();
  const { openLogin } = useAuthModal();
  const pathname = usePathname();
  const loading = status === "idle" || status === "loading";

  if (status === "unauthenticated") {
    return (
      <div className="flex flex-col items-start gap-3">
        <p className="text-sm">Please sign in to view your profile.</p>
        <button
          className="rounded-md border px-3 py-1.5 text-sm"
          onClick={() => {
            setReturnTo(pathname || "/account"); // 👈 remember where to return
            openLogin();
          }}
        >
          Sign in
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <HeaderStrip
        userName={displayName(user)}
        email={user?.email}
        phone={user?.phone}
        loading={loading}
      />
      <DetailsAndPrefs user={user} />
      <QuickTiles />
      <SecurityCard />
    </div>
  );
}

function HeaderStrip({
  userName,
  email,
  phone,
  loading,
}: {
  userName?: string;
  email?: string;
  phone?: string;
  loading?: boolean;
}) {
  const initials = (userName?.[0] || email?.[0] || "U").toUpperCase();

  return (
    <section className="flex items-center justify-between rounded-2xl border bg-white p-4 shadow-sm">
      <div className="flex items-center gap-3">
        <span className="grid h-12 w-12 place-items-center rounded-full bg-slate-900 text-white text-lg">
          {initials}
        </span>
        <div>
          <div className="text-base font-semibold">
            {loading ? "Loading…" : userName}
          </div>
          <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-slate-600">
            {email && (
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-emerald-700">
                <MailCheck className="h-3.5 w-3.5" />
                {email}
              </span>
            )}
            {phone && (
              <span className="inline-flex items-center gap-1 rounded-full bg-blue-50 px-2 py-0.5 text-blue-700">
                <Phone className="h-3.5 w-3.5" />
                {phone}
              </span>
            )}
            <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2 py-0.5 text-slate-700">
              <ShieldCheck className="h-3.5 w-3.5" />
              Member
            </span>
          </div>
        </div>
      </div>

      <button className="rounded-lg border px-3 py-1.5 text-sm hover:bg-gray-50">
        Edit
      </button>
    </section>
  );
}

function DetailsAndPrefs({ user }: { user: any }) {
  const { refresh } = useAuth();

  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const [form, setForm] = useState({
    first_name: user?.first_name ?? "",
    last_name: user?.last_name ?? "",
    phone: user?.phone ?? "",
    whatsapp: user?.metadata?.whatsapp_opt_in ?? true,
    promos: user?.metadata?.email_opt_in ?? false,
  });

  function onChange(e: React.ChangeEvent<HTMLInputElement>) {
    const { name, value, type, checked } = e.target;
    setForm((f) => ({ ...f, [name]: type === "checkbox" ? checked : value }));
  }

  async function onSave() {
    setError("");
    setSaving(true);
    try {
      const normalized = (form.phone || "").replace(/\D/g, "");
      if (normalized && !/^[6-9]\d{9}$/.test(normalized)) {
        throw new Error("Enter a valid 10-digit Indian mobile number.");
      }

      const res = await fetch("/api/account/profile", {
        method: "PATCH",
        headers: { "content-type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          first_name: form.first_name.trim(),
          last_name: form.last_name.trim(),
          phone: form.phone?.trim() || null,
          prefs: {
            whatsapp_opt_in: form.whatsapp,
            email_opt_in: form.promos,
          },
        }),
      });

      if (!res.ok) {
        const j = await res.json().catch(() => ({}));
        throw new Error(j?.message || "Save failed");
      }

      await refresh();
      setEditing(false);
    } catch (e: any) {
      setError(e?.message || "Save failed");
    } finally {
      setSaving(false);
    }
  }

  return (
    <section className="rounded-2xl border bg-white p-4">
      <div className="mb-3 flex items-center justify-between">
        <h2 className="text-sm font-semibold">Profile & Preferences</h2>
        {!editing ? (
          <button
            className="rounded-lg border px-3 py-1.5 text-sm hover:bg-gray-50"
            onClick={() => setEditing(true)}
          >
            Edit
          </button>
        ) : (
          <div className="flex gap-2">
            <button
              className="rounded-lg border px-3 py-1.5 text-sm hover:bg-gray-50"
              onClick={() => setEditing(false)}
              disabled={saving}
            >
              Cancel
            </button>
            <button
              className="rounded-lg bg-slate-900 px-3 py-1.5 text-sm text-white hover:bg-black disabled:opacity-60"
              onClick={onSave}
              disabled={saving}
            >
              {saving ? "Saving…" : "Save"}
            </button>
          </div>
        )}
      </div>

      {error && (
        <div className="mb-3 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
          {error}
        </div>
      )}

      <div className="grid gap-4 md:grid-cols-2">
        {/* Left: personal */}
        <div className="space-y-3">
          <Field label="First name">
            <Input
              name="first_name"
              value={form.first_name}
              onChange={onChange}
              disabled={!editing}
            />
          </Field>
          <Field label="Last name">
            <Input
              name="last_name"
              value={form.last_name}
              onChange={onChange}
              disabled={!editing}
            />
          </Field>
          <Field label="Email">
            <Input value={user?.email ?? ""} disabled />
            <span className="text-xs text-slate-500">
              To change email, contact support (temporary).
            </span>
          </Field>
          <Field label="Mobile (+91)">
            <Input
              name="phone"
              value={form.phone}
              onChange={onChange}
              disabled={!editing}
            />
          </Field>
        </div>

        {/* Right: preferences */}
        <div className="space-y-3">
          <Toggle
            checked={form.whatsapp}
            onChange={(v) => setForm((f) => ({ ...f, whatsapp: v }))}
            label="WhatsApp order updates"
            subtitle="Receive order and delivery updates on WhatsApp."
            disabled={!editing}
          />
          <Toggle
            checked={form.promos}
            onChange={(v) => setForm((f) => ({ ...f, promos: v }))}
            label="Email promotions"
            subtitle="Occasional offers and coupons."
            disabled={!editing}
          />
        </div>
      </div>
    </section>
  );
}

function QuickTiles() {
  return (
    <section className="grid gap-3 md:grid-cols-3">
      <Tile
        icon={<FilePlus2 className="h-5 w-5" />}
        title="Prescriptions"
        subtitle="Upload and manage"
        href="/account/prescriptions"
      />
      <Tile
        icon={<MapPin className="h-5 w-5" />}
        title="Default address"
        subtitle="View or change"
        href="/account/addresses"
      />
      <Tile
        icon={<Package className="h-5 w-5" />}
        title="Orders"
        subtitle="Track recent orders"
        href="/account/orders"
      />
    </section>
  );
}

function SecurityCard() {
  return (
    <section className="rounded-2xl border bg-white p-4">
      <div className="flex items-center justify-between">
        <div className="text-sm">
          <div className="font-semibold">Security</div>
          <div className="text-slate-600">Password last changed: —</div>
        </div>
        <Link href="/reset-password" className="rounded-lg border px-3 py-1.5 text-sm hover:bg-gray-50">
          Reset password
        </Link>
      </div>
    </section>
  );
}

/* ——— small UI helpers ——— */

function Field({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <label className="block">
      <div className="mb-1 text-xs font-medium text-slate-600">{label}</div>
      {children}
    </label>
  );
}

function Input(props: React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      {...props}
      className={[
        "h-10 w-full rounded-xl border border-slate-300 px-3 text-sm outline-none",
        props.disabled ? "bg-slate-50 text-slate-500" : "focus:border-slate-400",
      ].join(" ")}
    />
  );
}

function Toggle({
  checked,
  onChange,
  label,
  subtitle,
  disabled,
}: {
  checked: boolean;
  onChange: (v: boolean) => void;
  label: string;
  subtitle?: string;
  disabled?: boolean;
}) {
  return (
    <div className="flex items-start justify-between rounded-xl border p-3">
      <div className="mr-3">
        <div className="text-sm font-medium">{label}</div>
        {subtitle && <div className="text-xs text-slate-600">{subtitle}</div>}
      </div>
      <button
        type="button"
        aria-pressed={checked}
        disabled={disabled}
        onClick={() => !disabled && onChange(!checked)}
        className={[
          "relative h-6 w-11 rounded-full transition-colors",
          disabled ? "cursor-not-allowed opacity-60" : "cursor-pointer",
          checked ? "bg-slate-900" : "bg-slate-300",
        ].join(" ")}
      >
        <span
          className={[
            "absolute top-0.5 h-5 w-5 rounded-full bg-white transition-transform",
            checked ? "translate-x-5" : "translate-x-0.5",
          ].join(" ")}
        />
      </button>
    </div>
  );
}

function Tile({
  icon,
  title,
  subtitle,
  href,
}: {
  icon: React.ReactNode;
  title: string;
  subtitle: string;
  href: string;
}) {
  return (
    <Link
      href={href}
      className="flex items-center justify-between rounded-2xl border bg-white p-4 hover:bg-gray-50"
    >
      <div className="flex items-center gap-3">
        <span className="grid h-9 w-9 place-items-center rounded-full bg-slate-100 text-slate-700">
          {icon}
        </span>
        <div className="text-sm">
          <div className="font-semibold">{title}</div>
          <div className="text-slate-600">{subtitle}</div>
        </div>
      </div>
      <span className="text-slate-400">›</span>
    </Link>
  );
}

/* null-safe */
type NameLike =
  | { first_name?: string; last_name?: string; email?: string }
  | null
  | undefined;

function displayName(u: NameLike) {
  const full = [u?.first_name, u?.last_name].filter(Boolean).join(" ").trim();
  return full || u?.email || "Account";
}
