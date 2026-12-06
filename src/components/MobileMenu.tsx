"use client";

import { useRef } from "react";
import Link from "next/link";
import { ChevronRight, Menu, X } from "lucide-react";

type NavLink = { href: string; label: string };

export default function MobileMenu({ links, children }: { links: NavLink[]; children: React.ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);
  const close = () => ref.current?.close();

  return (
    <>
      <button
        type="button"
        aria-label="Open menu"
        aria-haspopup="dialog"
        onClick={() => ref.current?.showModal()}
        className="flex h-10 w-10 items-center justify-center rounded-full border border-cocoa/30 transition duration-200 hover:border-cocoa hover:bg-cocoa hover:text-cream active:scale-95 md:hidden"
      >
        <Menu size={18} aria-hidden="true" />
      </button>

      <dialog
        ref={ref}
        aria-label="Menu"
        onClick={(e) => {
          const t = e.target as HTMLElement;
          // clicking the backdrop or any link closes the menu
          if (t === e.currentTarget || t.closest("a")) close();
        }}
        onSubmit={close}
        className="m-0 h-dvh max-h-none w-80 max-w-[85vw] border-0 bg-cream p-0 text-cocoa backdrop:bg-cocoa-deep/40 backdrop:backdrop-blur-sm motion-safe:animate-drawer md:hidden"
      >
        <div className="flex h-full flex-col gap-6 p-6">
          <div className="flex items-center justify-between">
            <span className="font-display text-2xl font-semibold">Glamour</span>
            <button
              type="button"
              aria-label="Close menu"
              onClick={close}
              className="flex h-10 w-10 items-center justify-center rounded-full border border-cocoa/30 transition duration-200 hover:bg-sand active:scale-95"
            >
              <X size={18} aria-hidden="true" />
            </button>
          </div>

          <nav aria-label="Mobile">
            <ul className="divide-y divide-sand border-y border-sand">
              {links.map((l) => (
                <li key={l.href}>
                  <Link href={l.href} className="flex min-h-14 items-center justify-between text-lg font-medium">
                    {l.label}
                    <ChevronRight size={18} aria-hidden="true" />
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div className="mt-auto border-t border-sand pt-6">{children}</div>
        </div>
      </dialog>
    </>
  );
}