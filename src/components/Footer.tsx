import Link from "next/link";
import { Clock, Mail, MapPin, Phone } from "lucide-react";
import { HAIRCARE_HREF } from "@/lib/catalog";
import { SITE } from "@/lib/site";

const shop = [
  { href: "/shop", label: "All products" },
  { href: "/shop?category=skincare", label: "Skincare" },
  { href: "/shop?category=makeup", label: "Makeup" },
  { href: HAIRCARE_HREF, label: "Haircare" },
  { href: "/shop?category=tools", label: "Tools & brushes" },
];

const account = [
  { href: "/login", label: "Log in" },
  { href: "/register", label: "Create an account" },
  { href: "/wishlist", label: "Wishlist" },
  { href: "/cart", label: "Cart" },
];

const care = [
  { href: "/policies/shipping", label: "Shipping & delivery" },
  { href: "/policies/returns", label: "Returns & refunds" },
  { href: "/policies/privacy", label: "Privacy policy" },
  { href: "/policies/terms", label: "Terms of service" },
];

const link = "underline-offset-4 transition hover:text-cream hover:underline";
const heading = "mb-4 text-sm font-semibold uppercase tracking-widest text-cream";

export default function Footer() {
  return (
    <footer className="mt-24 bg-cocoa-deep text-cream/80">
      <div className="mx-auto grid max-w-6xl gap-12 px-4 py-16 sm:px-8 md:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1fr_1.4fr]">
        <div>
          <Link href="/" className="flex items-center gap-2 font-display text-3xl font-semibold text-cream">
            <svg width="30" height="30" viewBox="0 0 56 56" aria-hidden="true">
              <circle cx="28" cy="28" r="26" className="fill-blush" />
              <circle cx="35" cy="21" r="13" className="fill-cocoa" />
            </svg>
            {SITE.name}
          </Link>
          <p className="mt-4 max-w-xs text-sm">
            Gentle skincare and easy-wear makeup, chosen for real routines.
          </p>
          <p className="mt-6 inline-flex rounded-full border border-cream/25 px-4 py-2 text-xs">
            Cash on delivery
          </p>
        </div>

        <nav aria-label="Shop">
          <h2 className={heading}>Shop</h2>
          <ul className="space-y-3 text-sm">
            {shop.map((l) => (
              <li key={l.href}>
                <Link href={l.href} className={link}>{l.label}</Link>
              </li>
            ))}
          </ul>
        </nav>

        <nav aria-label="Account">
          <h2 className={heading}>Account</h2>
          <ul className="space-y-3 text-sm">
            {account.map((l) => (
              <li key={l.href}>
                <Link href={l.href} className={link}>{l.label}</Link>
              </li>
            ))}
          </ul>
        </nav>

        <nav aria-label="Customer care">
          <h2 className={heading}>Customer care</h2>
          <ul className="space-y-3 text-sm">
            {care.map((l) => (
              <li key={l.href}>
                <Link href={l.href} className={link}>{l.label}</Link>
              </li>
            ))}
          </ul>
        </nav>

        <div>
          <h2 className={heading}>Contact</h2>
          <ul className="space-y-4 text-sm">
            <li className="flex items-start gap-3">
              <Mail size={18} aria-hidden="true" className="mt-0.5 shrink-0" />
              <a href={`mailto:${SITE.email}`} className={link}>{SITE.email}</a>
            </li>
            <li className="flex items-start gap-3">
              <Phone size={18} aria-hidden="true" className="mt-0.5 shrink-0" />
              <a href={`tel:${SITE.phone.replace(/\s/g, "")}`} className={link}>{SITE.phone}</a>
            </li>
            <li className="flex items-start gap-3">
              <MapPin size={18} aria-hidden="true" className="mt-0.5 shrink-0" />
              <span>{SITE.address}</span>
            </li>
            <li className="flex items-start gap-3">
              <Clock size={18} aria-hidden="true" className="mt-0.5 shrink-0" />
              <span>{SITE.hours}</span>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-cream/15">
        <div className="mx-auto flex max-w-6xl flex-col gap-2 px-4 py-6 text-xs sm:px-8 md:flex-row md:justify-between">
          <p>© 2026 {SITE.name}. Demo project, not a real store.</p>
          <p>
            Photos from{" "}
            <a href="https://www.pexels.com" className={link}>Pexels</a> and{" "}
            <a href="https://unsplash.com" className={link}>Unsplash</a>. Product data from public demo APIs.
          </p>
        </div>
      </div>
    </footer>
  );
}