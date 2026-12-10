import { Suspense } from "react";
import Link from "next/link";
import CartLink from "@/components/CartLink";
import CartSync from "@/components/CartSync";
import MobileAccount from "@/components/MobileAccount";
import MobileMenu from "@/components/MobileMenu";
import MobileSearch from "@/components/MobileSearch";
import SearchForm from "@/components/SearchForm";
import UserMenu from "@/components/UserMenu";
import { Heart } from "lucide-react";


const links = [
  { href: "/shop", label: "Shop" },
  { href: "/shop?category=skincare", label: "Skincare" },
  { href: "/shop?category=makeup", label: "Makeup" },
  { href: "/shop?category=tools", label: "Tools" },
  { href: "/shop?category=haircare", label: "Haircare" },
];

const linkClass =
  "relative py-1 text-sm font-medium after:absolute after:-bottom-0.5 after:left-0 after:h-0.5 after:w-full after:origin-left after:scale-x-0 after:rounded-full after:bg-cocoa after:transition-transform after:duration-300 hover:after:scale-x-100 focus-visible:after:scale-x-100";

export default function Navbar() {
  return (
    <header className="sticky top-0 z-40 border-b border-sand bg-cream/80 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-6 px-4 py-3 sm:px-8">
        <div className="flex items-center gap-3">
          <MobileMenu links={links}>
            <Suspense
              fallback={
                <div className="h-12 animate-pulse rounded-full bg-sand" />
              }
            >
              <MobileAccount />
            </Suspense>
          </MobileMenu>

          <Link
            href="/"
            className="group flex items-center gap-2 font-display text-3xl font-semibold"
          >
            <svg
              width="30"
              height="30"
              viewBox="0 0 56 56"
              aria-hidden="true"
              className="transition duration-500 group-hover:rotate-12"
            >
              <circle cx="28" cy="28" r="26" className="fill-blush" />
              <circle cx="35" cy="21" r="13" className="fill-cocoa" />
            </svg>
            Glamour
          </Link>
        </div>

        <nav aria-label="Main" className="hidden gap-6 lg:flex">
          {links.map((l) => (
            <Link key={l.href} href={l.href} className={linkClass}>
              {l.label}
            </Link>
          ))}
        </nav>

        <SearchForm id="nav-search" className="hidden w-52 xl:block" />

        <div className="flex items-center gap-2 sm:gap-3">
          <div className="hidden lg:block">
            <Suspense
              fallback={
                <span className="block h-10 w-24 animate-pulse rounded-full bg-sand" />
              }
            >
              <UserMenu />
            </Suspense>
          </div>
          <Link
            href="/wishlist"
            aria-label="Wishlist"
            title="Wishlist"
            className="hidden h-10 w-10 items-center justify-center rounded-full border border-cocoa/30 transition duration-200 hover:border-cocoa hover:bg-cocoa hover:text-cream active:scale-95 lg:flex"
          >
            <Heart size={18} aria-hidden="true" />
          </Link>

          <Suspense
            fallback={
              <span className="block h-10 w-10 animate-pulse rounded-full bg-sand xl:hidden" />
            }
          >
            <MobileSearch />
          </Suspense>
          <CartLink />
        </div>
      </div>

      <Suspense fallback={null}>
        <CartSync />
      </Suspense>
    </header>
  );
}