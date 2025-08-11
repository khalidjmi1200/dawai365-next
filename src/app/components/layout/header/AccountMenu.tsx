"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { User, MapPin, Package, KeyRound, LogOut, Pill } from "lucide-react";
import { useAuth } from "./../../../../app/contexts/auth-context";
import { useAuthModal } from "./../../../../app/contexts/auth-modal";

export default function AccountMenu() {
    const { user, status, logout } = useAuth();
    const router = useRouter();

    const { openLogin } = useAuthModal();
    const isLoggedIn = status === "authenticated";

    const [open, setOpen] = useState(false);
    const btnRef = useRef<HTMLButtonElement>(null);
    const menuRef = useRef<HTMLDivElement>(null);
    useEffect(() => {
        const onDown = (e: MouseEvent) => {
            const t = e.target as Node;
            if (!menuRef.current || !btnRef.current) return;
            if (!btnRef.current.contains(t) && !menuRef.current.contains(t)) setOpen(false);
        };
        document.addEventListener("mousedown", onDown);
        return () => document.removeEventListener("mousedown", onDown);
    }, []);

    if (!isLoggedIn) {
        return (
            <button onClick={openLogin} className="hidden md:inline-flex items-center gap-1 text-sm text-gray-700 hover:text-black">
                <User className="h-5 w-5" />
                <span>Login / Register</span>
            </button>
        );
    }

    async function handleLogout() {
        await logout();        // clears cookie via API + flips auth state
        setOpen(false);
        router.replace("/");   // ⬅️ send user to landing page
    }

    const name = user?.first_name || user?.email || "Account";
    const initials = (user?.first_name?.[0] || user?.email?.[0] || "U").toUpperCase();

    return (
        <div className="relative z-50">
            <button ref={btnRef} aria-haspopup="menu" aria-expanded={open} onClick={() => setOpen(v => !v)}
                className="flex items-center gap-2 rounded-full border px-3 py-1.5 hover:bg-gray-50">
                <span className="grid h-8 w-8 place-items-center rounded-full bg-black text-white text-sm">{initials}</span>
                <span className="hidden sm:block text-sm">{name}</span>
            </button>

            {open && (
                <div ref={menuRef} role="menu" className="absolute right-0 mt-2 w-64 rounded-xl border bg-white shadow-lg ring-1 ring-black/5 overflow-hidden">
                    <div className="px-4 py-3 border-b">
                        <p className="text-xs text-gray-600">Signed in as</p>
                        <p className="truncate text-sm font-medium">{user?.email}</p>
                    </div>
                    <nav className="p-1">
                        <MenuItem href="/account/profile" label="Profile" />
                        <MenuItem href="/account/prescriptions" label="Prescriptions" />
                        <MenuItem href="/account/addresses" label="Addresses" />
                        <MenuItem href="/account/orders" label="Orders" />
                        <MenuItem href="/account/change-password" label="Change password" />
                    </nav>
                    <button role="menuitem" onClick={handleLogout} className="flex w-full items-center gap-3 px-4 py-2 text-left text-red-600 hover:bg-red-50">
                        <LogOut className="h-4 w-4" />
                        Sign out
                    </button>
                </div>
            )}
        </div>
    );
}

function MenuItem({ href, label }: { href: string; label: string }) {
    return (
        <Link role="menuitem" href={href} className="flex items-center gap-3 rounded-md px-4 py-2 hover:bg-gray-50">
            <span className="text-sm">{label}</span>
        </Link>
    );
}
