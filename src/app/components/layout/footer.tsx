"use client";

import Link from "next/link";
import Image from "next/image";
import { useStoreSettings } from "../../hooks/use-store-settings";
import PaymentBadges from "./shared/PaymentBadges";
import Logo from "../../components/layout/Logo";

import { useCategories } from "../../contexts/categories-context";
import {
    FaShieldAlt,
    FaTruck,
    FaLock,
    FaFacebookF,
    FaInstagram,
    FaTwitter,
    FaLinkedinIn,
    FaApple,
    FaGooglePlay,
} from "react-icons/fa";
import { useState } from "react";

function BrandName({ name }: { name: string }) {
    const m = name.match(/^(.*?)(\d+)\s*$/);
    if (!m) return <span className="font-semibold">{name}</span>;
    const [, head, digits] = m;
    return (
        <span className="font-semibold">
            {head}
            <span className="text-green-500">{digits}</span>
        </span>
    );
}

function Social({ href, label, children }: { href?: string; label: string; children: React.ReactNode }) {
    if (!href) return null;
    return (
        <a
            href={href}
            aria-label={label}
            className="p-2 rounded-md text-white/90 hover:text-white hover:bg-blue-900/50 transition"
            target="_blank"
            rel="noreferrer"
        >
            {children}
        </a>
    );
}

function Column({
    title,
    children,
}: {
    title: string;
    children: React.ReactNode;
}) {
    const [open, setOpen] = useState(false);
    return (
        <div>
            {/* mobile collapsible header */}
            <button
                className="w-full flex items-center justify-between md:hidden py-3 border-b border-blue-900/60"
                onClick={() => setOpen((v) => !v)}
                aria-expanded={open}
            >
                <span className="text-sm font-semibold text-white">{title}</span>
                <span className="text-blue-200">{open ? "−" : "+"}</span>
            </button>

            <h3 className="hidden md:block text-base font-semibold text-white uppercase tracking-wide mb-3">
                {title}
            </h3>
            <ul
                role="list"
                className={`${open ? "block" : "hidden"
                    } md:block text-[15px] text-blue-300/90 space-y-2 pt-2 md:pt-0`}
            >
                {children}
            </ul>
        </div>
    );
}

export default function Footer() {
    const { data } = useStoreSettings();
    const { parents } = useCategories();

    const year = new Date().getFullYear();

    return (
        <footer className="bg-blue-950 text-white mt-auto">
            <div className="container mx-auto px-4 sm:px-6">

                {/* trust strip */}
                <div className="bg-white text-gray-800 shadow-lg rounded-2xl px-4 sm:px-6 py-5 flex flex-col gap-4 md:flex-row md:items-center md:justify-between -translate-y-5">
                    <div className="flex items-center gap-4">
                        <span className="text-2xl text-blue-700">
                            <Logo size="md" />
                        </span>
                        {/* app badges – use static sizes and don't override with CSS */}
                        <div className="flex items-center gap-2">
                            <a href={data?.whatsapp || "#"} aria-label="Download on the App Store">
                                <Image
                                    src="/app-store-badge.png"
                                    alt="App Store"
                                    width={120}
                                    height={36}
                                    priority
                                />
                            </a>
                            <a href={data?.whatsapp || "#"} aria-label="Get it on Google Play">
                                <Image
                                    src="/google-play-badge.png"
                                    alt="Google Play"
                                    width={120}
                                    height={36}
                                    priority
                                />
                            </a>
                        </div>
                    </div>

                    <p className="text-sm md:text-base text-gray-700 md:max-w-[520px]">
                        Your trusted online pharmacy. Fast delivery, certified medicines, expert support.
                    </p>

                    <div className="grid grid-cols-3 gap-4 text-sm">
                        <div className="flex items-center gap-2">
                            <FaShieldAlt className="text-green-600" />
                            <span>MOHAP / DHA Approved</span>
                        </div>
                        <div className="flex items-center gap-2">
                            <FaTruck className="text-blue-600" />
                            <span>Fast Delivery</span>
                        </div>
                        <div className="flex items-center gap-2">
                            <FaLock className="text-purple-600" />
                            <span>Secure Payments</span>
                        </div>
                    </div>
                </div>

                {/* columns */}
                {/* columns */}
                <nav aria-label="Footer" className="grid grid-cols-1 md:grid-cols-4 gap-8 py-6 md:py-10">
                    {/* store info */}
                    <div>
                        <div className="text-xl mb-2">
                            <Logo size="md" onDark />
                        </div>
                        <p className="text-blue-300/90 text-sm mb-4">
                            Your trusted partner in healthcare. Premium medical devices and medicines delivered to your door.
                        </p>
                        <div className="text-blue-300/80 text-xs space-y-2">
                            {data?.address && <div>{data.address}</div>}
                            {data?.phone && <div>{data.phone}</div>}
                            {data?.supportEmail && <div>{data.supportEmail}</div>}
                            {data?.hours && <div>{data.hours}</div>}
                        </div>
                        {(data?.license || data?.license) && (
                            <div className="mt-3 inline-flex items-center rounded-lg border border-blue-900/60 px-2 py-1 text-[11px] text-blue-100">
                                {data?.license || `License: ${data?.license}`}
                            </div>
                        )}

                        {/* social */}
                        <div className="flex gap-2 mt-4">
                            <Social href={data?.social?.facebook} label="Facebook"><FaFacebookF size={16} /></Social>
                            <Social href={data?.social?.instagram} label="Instagram"><FaInstagram size={16} /></Social>
                            <Social href={data?.social?.x} label="Twitter / X"><FaTwitter size={16} /></Social>
                            <Social href={data?.social?.linkedin} label="LinkedIn"><FaLinkedinIn size={16} /></Social>
                        </div>

                        {/* payments */}
                        <div className="mt-5">
                            <p className="text-xs text-blue-200 mb-2">We accept</p>
                            <PaymentBadges />
                        </div>
                    </div>  {/* ← CLOSE THIS DIV! */}

                    {/* quick links */}
                    <Column title="Quick Links">
                        <li><Link href="/about" className="hover:text-white">About Us</Link></li>
                        <li><Link href="/products" className="hover:text-white">All Products</Link></li>
                        <li><Link href="/brands" className="hover:text-white">Brands</Link></li>
                        <li><Link href="/special-deals" className="hover:text-white">Special Deals</Link></li>
                        <li><Link href="/blog" className="hover:text-white">Health Blog</Link></li>
                        <li><Link href="/contact" className="hover:text-white">Contact Us</Link></li>
                    </Column>

                    {/* categories */}
                    <Column title="Categories">
                        {parents.slice(0, 10).map((c) => (
                            <li key={c.id}>
                                <Link href={`/category/${c.handle || c.id}`} className="hover:text-white">
                                    {c.name}
                                </Link>
                            </li>
                        ))}
                    </Column>

                    {/* customer service */}
                    <Column title="Customer Service">
                        <li><Link href="/help" className="hover:text-white">Help Center</Link></li>
                        <li><Link href="/shipping-info" className="hover:text-white">Shipping Info</Link></li>
                        <li><Link href="/legal/returns" className="hover:text-white">Returns & Refunds</Link></li>
                        <li><Link href="/orders" className="hover:text-white">Track Your Order</Link></li>
                        <li><Link href="/faq" className="hover:text-white">FAQ</Link></li>
                    </Column>
                </nav>


                {/* newsletter */}
                {/* <div className="rounded-2xl border border-blue-900/60 p-4 md:p-6">
                    <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                        <div>
                            <h4 className="text-white font-semibold">Stay in the loop</h4>
                            <p className="text-blue-300/80 text-sm">Get deals, health tips, and new arrivals.</p>
                        </div>
                        <form
                            className="flex w-full md:w-auto"
                            onSubmit={(e) => {
                                e.preventDefault();
                                // TODO: hook to newsletter endpoint
                            }}
                        >
                            <input
                                type="email"
                                required
                                placeholder="Your email address"
                                className="w-full md:w-80 h-10 rounded-l-xl border border-blue-900/60 bg-transparent px-3 text-sm placeholder:text-blue-300/60 outline-none"
                            />
                            <button
                                type="submit"
                                className="h-10 px-4 rounded-r-xl bg-white text-blue-950 text-sm font-semibold hover:bg-blue-100"
                            >
                                Subscribe
                            </button>
                        </form>
                    </div>
                </div> */}

                {/* legal bar */}
                <div className="border-t border-blue-900/60 mt-6 py-4 text-xs text-blue-300/80 flex flex-col md:flex-row items-center justify-between gap-2">
                    <div className="flex flex-col md:flex-row md:items-center gap-2 md:gap-4">
                        <span>© {year} {data?.storeName ?? "Dawai365"}. All rights reserved.</span>
                        <Link href="/legal/privacy" className="hover:text-white">Privacy Policy</Link>
                        <Link href="/legal/terms" className="hover:text-white">Terms of Service</Link>
                        <Link href="/legal/shipping" className="hover:text-white">Shipping Policy</Link>
                        <Link href="/legal/cookies" className="hover:text-white">Cookie Policy</Link>
                    </div>
                    {(data?.license || data?.license) && (
                        <span className="text-[11px]">
                            {data?.license || `License: ${data?.license}`}
                        </span>
                    )}
                </div>
            </div>
        </footer>
    );
}
