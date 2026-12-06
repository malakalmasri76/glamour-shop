"use client";

import { useRef, useState, useTransition } from "react";
import { Trash2 } from "lucide-react";
import { deleteProduct } from "@/app/actions/products";

export default function DeleteProductButton({ id, name }: { id: string; name: string }) {
  const ref = useRef<HTMLDialogElement>(null);
  const [pending, start] = useTransition();
  const [error, setError] = useState<string>();

  function open() {
    setError(undefined);
    ref.current?.showModal();
  }

  function close() {
    ref.current?.close();
  }

  function confirmDelete() {
    start(async () => {
      const res = await deleteProduct(id);
      if (res?.error) setError(res.error);
      else close();
    });
  }

  return (
    <>
      <button
        type="button"
        onClick={open}
        className="inline-flex min-h-10 items-center gap-2 rounded-full border border-red-800/30 px-4 text-sm font-medium text-red-800 transition duration-200 hover:border-red-800 hover:bg-red-800 hover:text-white active:scale-95"
      >
        <Trash2 size={16} aria-hidden="true" />
        Delete
      </button>

      <dialog
        ref={ref}
        aria-labelledby={`delete-title-${id}`}
        onClick={(e) => {
          if (e.target === e.currentTarget && !pending) close();
        }}
        className="m-auto w-[min(92vw,26rem)] rounded-3xl border-0 bg-cream p-0 text-cocoa shadow-2xl backdrop:bg-cocoa-deep/50 backdrop:backdrop-blur-sm motion-safe:animate-rise"
      >
        <div className="p-8">
          <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-full bg-red-100 text-red-800">
            <Trash2 size={22} aria-hidden="true" />
          </div>

          <h2 id={`delete-title-${id}`} className="font-display text-3xl">
            Delete this product?
          </h2>
          <p className="mt-3">
            <strong>{name}</strong> will be removed from the shop. This can&apos;t be undone.
          </p>

          {error && (
            <p role="alert" className="mt-4 rounded-xl bg-red-50 p-3 text-sm font-medium text-red-900">
              {error}
            </p>
          )}

          <div className="mt-8 flex gap-3">
            <button
              type="button"
              onClick={close}
              disabled={pending}
              className="min-h-12 flex-1 rounded-full border border-cocoa/30 font-medium transition duration-200 hover:bg-sand active:scale-95 disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={confirmDelete}
              disabled={pending}
              className="min-h-12 flex-1 rounded-full bg-red-800 font-medium text-white transition duration-200 hover:bg-red-900 active:scale-95 disabled:opacity-60"
            >
              {pending ? "Deleting..." : "Delete"}
            </button>
          </div>
        </div>
      </dialog>
    </>
  );
}