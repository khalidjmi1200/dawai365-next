"use client";

import Link from "next/link";
import Image from "next/image";
import { useStoreSettings } from "../../hooks/use-store-settings";
import { useCategories } from "../../contexts/categories-context";
import {
  FaShieldAlt,
  FaTruck,
  FaLock,
  FaFacebookF,
  FaInstagram,
  FaTwitter,
  FaLinkedinIn,
} from "react-icons/fa";

// ---- BrandName (styles trailing digits, never duplicates) ----
function BrandName({ name }: { name: string }) {
  const m = name.match(/^(.*?)(\d+)\s*$/);
  if (!m) return <span className="font-bold">{name}</span>;
  const [, head, digits] = m;
  return (
    <span className="font-bold">
      {head}
      <span className="text-green-500">{digits}</span>
    </span>
  );
}

function Badge({ icon, text }: { icon: React.ReactNode; text: string }) {
  return (
    <div className="flex items-center gap-2">
      {icon}
      <span className="text-xs text-gray-700">{text}</span>
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <h3 className="text-base font-semibold text-white uppercase tracking-wide mb-3">{title}</h3>
      <ul role="list" className="flex flex-col gap-2 text-blue-300/90 text-[15px]">
        {children}
      </ul>
    </div>
  );
}

function Social({ href, label, children }: { href: string; label: string; children: React.ReactNode }) {
  return (
    <a
      href={href}
      aria-label={label}
      className="p-2.5 rounded-md text-white hover:text-blue-300 hover:bg-blue-900/50 transition"
      target="_blank"
      rel="noreferrer"
    >
      {children}
    </a>
  );
}

function CategoriesList() {
  const { parents } = useCategories();
  return (
    <ul className="flex flex-col gap-2 text-blue-200/90 text-[15px]">
      {parents.slice(0, 8).map((c) => (
        <li key={c.id}>
          <a href={`/category/${c.handle || c.id}`} className="hover:text-blue-300">
            {c.name}
          </a>
        </li>
      ))}
    </ul>
  );
}




export default function Footer() {
  const { data } = useStoreSettings();

  return (
    <footer className="bg-blue-950 text-white pt-6 pb-0 mt-auto">
      <div className="container mx-auto px-4 sm:px-6">
        {/* Top trust strip */}
        <div className="bg-white text-gray-800 shadow-lg rounded-xl px-4 sm:px-6 py-4 sm:py-5 flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-6">
          <div className="flex flex-col sm:flex-row items-center gap-4">
            <span className="text-2xl flex items-center gap-1 text-blue-700">
              <BrandName name={data?.storeName ?? "Dawai365"} />
            </span>
            <div className="flex items-center gap-2">
              <Image src="/app-store-badge.png" alt="App Store" width={120} height={36} priority />
              <Image src="/google-play-badge.png" alt="Google Play" width={120} height={36} priority />
            </div>
          </div>

          <div className="flex-1 text-center md:text-left">
            <span className="text-gray-700 font-medium">
              Your trusted online pharmacy. Fast delivery, certified medicines, expert support.
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Badge icon={<FaShieldAlt className="text-green-500" />} text="FDA Approved" />
            <Badge icon={<FaTruck className="text-blue-500" />} text="Free Shipping" />
            <Badge icon={<FaLock className="text-purple-500" />} text="Secure Payment" />
          </div>
        </div>

        {/* Middle grid */}
        <nav aria-label="Footer" className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-8 py-10">
          <div>
            <div className="text-xl mb-2">
              <BrandName name={data?.storeName ?? "Dawai365"} />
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
            {data?.license && (
              <div className="mt-3 inline-flex items-center rounded-lg border border-blue-900/60 px-2 py-1 text-[11px] text-blue-100">
                {data.license}
              </div>
            )}
          </div>

          <Section title="QUICK LINKS">
            <li><Link className="hover:text-blue-300" href="/about">About Us</Link></li>
            <li><Link className="hover:text-blue-300" href="/products">All Products</Link></li>
            <li><Link className="hover:text-blue-300" href="/brands">Brands</Link></li>
            <li><Link className="hover:text-blue-300" href="/special-deals">Special Deals</Link></li>
            <li><Link className="hover:text-blue-300" href="/blog">Health Blog</Link></li>
            <li><Link className="hover:text-blue-300" href="/contact">Contact Us</Link></li>
          </Section>

          <Section title="CATEGORIES">
            <CategoriesList />
          </Section>

          <Section title="CUSTOMER SERVICE">
            <li><Link className="hover:text-blue-300" href="/help">Help Center</Link></li>
            <li><Link className="hover:text-blue-300" href="/shipping-info">Shipping Info</Link></li>
            <li><Link className="hover:text-blue-300" href="/legal/returns">Returns & Refunds</Link></li>
            <li><Link className="hover:text-blue-300" href="/orders">Track Your Order</Link></li>
            <li><Link className="hover:text-blue-300" href="/faq">FAQ</Link></li>
          </Section>
        </nav>

        {/* Bottom bar */}
        <div className="border-t border-blue-900/60 mt-2 pt-4 pb-4">
          <div className="flex flex-col md:flex-row items-center justify-between gap-2 text-xs text-blue-300/80">
            <div className="flex flex-col md:flex-row md:items-center gap-2 md:gap-4">
              <span>© {new Date().getFullYear()} {data?.storeName ?? "Dawai365"}. All rights reserved.</span>
              <Link href="/legal/privacy" className="hover:text-blue-300">Privacy Policy</Link>
              <Link href="/legal/terms" className="hover:text-blue-300">Terms of Service</Link>
              <Link href="/contact" className="hover:text-blue-300">Contact</Link>
            </div>
            <div className="flex gap-2 mt-2 md:mt-0">
              <Social href={data?.social?.facebook || "#"} label="Facebook"><FaFacebookF size={16} /></Social>
              <Social href={data?.social?.instagram || "#"} label="Instagram"><FaInstagram size={16} /></Social>
              <Social href={data?.social?.x || "#"} label="Twitter / X"><FaTwitter size={16} /></Social>
              <Social href="#" label="LinkedIn"><FaLinkedinIn size={16} /></Social>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
