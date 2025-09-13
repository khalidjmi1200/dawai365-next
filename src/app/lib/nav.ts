// app/lib/nav.ts
export type NavLink = { label: string; href: string };
export type FooterColumn = { title: string; links: NavLink[] };

export const HEADER_LINKS: NavLink[] = [
  { label: "Shop", href: "/products" },
  { label: "Deals", href: "/deals" },
  { label: "Brands", href: "/brands" },
  { label: "Track Order", href: "/account/orders" },
  { label: "Contact", href: "/contact" },
];

export const FOOTER_COLUMNS: FooterColumn[] = [
  {
    title: "Shop",
    links: [
      { label: "Categories", href: "/categories" },
      { label: "Brands", href: "/brands" },
      { label: "Best Sellers", href: "/best-sellers" },
      { label: "New Arrivals", href: "/new" },
      { label: "Deals", href: "/deals" },
    ],
  },
  {
    title: "Help",
    links: [
      { label: "Help Center", href: "/help" },
      { label: "FAQ", href: "/faq" },
      { label: "Contact Us", href: "/contact" },
      { label: "Order Tracking", href: "/account/orders" },
      { label: "Upload Prescription", href: "/account/prescriptions" },
    ],
  },
  {
    title: "Policies",
    links: [
      { label: "Shipping", href: "/policies/shipping" },
      { label: "Returns", href: "/policies/returns" },
      { label: "Privacy", href: "/policies/privacy" },
      { label: "Terms", href: "/policies/terms" },
      // If you want Cookies as well, add:
      // { label: "Cookies", href: "/legal/cookies" },
    ],
  },
  {
    title: "Company",
    links: [
      { label: "About", href: "/about" },
      { label: "Careers", href: "/careers" },
      { label: "Blog", href: "/blog" },
    ],
  },
];

// Bottom bar shows only Policies on mobile:
export const FOOTER_BOTTOM_LINKS: NavLink[] =
  (FOOTER_COLUMNS.find((c) => c.title === "Policies")?.links ?? []);
