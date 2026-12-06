"use client";

import { useRef } from "react";
import { SlidersHorizontal, X } from "lucide-react";

type Props = {
  search: React.ReactNode;
  activeCount: number;
  children: React.ReactNode;
};

export default function FilterSheet({ search, activeCount, children }: Props) {
  const ref = useRef<HTMLDialogElement>(null);
  const close = () => ref.current?.close();

  return (
    <div className="space-y-6">
      <div className="flex items-end gap-3">
        <div className="flex-1">{search}</div>

        <button
          type="button"
          aria-label={activeCount > 0 ? `Filters, ${activeCount} active` : "Filters"}
          aria-haspopup="dialog"
          onClick={() => ref.current?.showModal()}
          className="relative flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-cocoa/30 transition duration-200 hover:border-cocoa hover:bg-cocoa hover:text-cream active:scale-95 md:hidden"
        >
          <SlidersHorizontal size={18} aria-hidden="true" />
          {activeCount > 0 && (
            <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-blush px-1 text-[11px] font-bold text-cocoa-deep ring-2 ring-cream">
              {activeCount}
            </span>
          )}
        </button>
      </div>

      {/* Mobile: bottom sheet. Desktop: regular sidebar */}
      <dialog
        ref={ref}
        aria-label="Filters"
        onClick={(e) => {
          if (e.target === e.currentTarget) close();
        }}
        className="m-0 mt-auto max-h-[85dvh] w-full max-w-none overflow-y-auto rounded-t-3xl border-0 bg-cream p-0 text-cocoa backdrop:bg-cocoa-deep/40 backdrop:backdrop-blur-sm motion-safe:animate-sheet md:static md:mt-0 md:block md:max-h-none md:overflow-visible md:rounded-none md:bg-transparent md:text-inherit md:animate-none"
      >
        <div className="flex items-center justify-between border-b border-sand p-5 md:hidden">
          <h2 className="font-display text-2xl">Filters</h2>
          <button
            type="button"
            aria-label="Close filters"
            onClick={close}
            className="flex h-10 w-10 items-center justify-center rounded-full border border-cocoa/30 transition duration-200 hover:bg-sand active:scale-95"
          >
            <X size={18} aria-hidden="true" />
          </button>
        </div>

        <div className="space-y-6 p-5 md:p-0">{children}</div>
      </dialog>
    </div>
  );
}