"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { Search, X } from "lucide-react";
import SearchForm from "@/components/SearchForm";

// Search icon for screens below xl. Opens the search field in a panel under the header.
export default function MobileSearch() {
  // remember the page where the panel was opened: navigating elsewhere closes it
  // automatically, with no setState inside an effect
  const pathname = usePathname();
  const [openedAt, setOpenedAt] = useState<string | null>(null);
  const open = openedAt === pathname;
  const panelRef = useRef<HTMLDivElement>(null);

  const close = () => setOpenedAt(null);

  // focus the input when opened, close on Escape
  useEffect(() => {
    if (!open) return;
    panelRef.current?.querySelector("input")?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpenedAt(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <div className="xl:hidden">
      <button
        type="button"
        onClick={() => setOpenedAt(open ? null : pathname)}
        aria-label={open ? "Close search" : "Search"}
        aria-expanded={open}
        aria-controls="mobile-search-panel"
        className="flex h-10 w-10 items-center justify-center rounded-full border border-cocoa/30 transition duration-200 hover:border-cocoa hover:bg-cocoa hover:text-cream active:scale-95"
      >
        {open ? <X size={18} aria-hidden="true" /> : <Search size={18} aria-hidden="true" />}
      </button>

      {/* positioned against the sticky <header> */}
      <div
        id="mobile-search-panel"
        ref={panelRef}
        hidden={!open}
        onSubmit={close}
        className="absolute inset-x-0 top-full border-b border-sand bg-cream/95 px-4 py-3 shadow-sm backdrop-blur-md sm:px-8"
      >
        <div className="mx-auto max-w-7xl">
          <SearchForm id="nav-search-mobile" />
        </div>
      </div>
    </div>
  );
}