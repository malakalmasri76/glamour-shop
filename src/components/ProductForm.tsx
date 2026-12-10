"use client";

import { useState, useTransition } from "react";
import { saveProduct } from "@/app/actions/products";
import { CATALOG } from "@/lib/catalog";

const ALL_TYPES = [
  ...new Set(
    Object.values(CATALOG).flatMap((c) => c.groups.flatMap((g) => g.types)),
  ),
];

export type ProductInitial = {
  id: string;
  name: string;
  type: string;
  description: string;
  category: "SKINCARE" | "MAKEUP" | "TOOLS" | "HAIRCARE";
  price: number; // in cents
  stock: number;
  featured: boolean;
  skinTypes: string[];
  images: string[];
  shades: { name: string; hex: string }[];
  brand: string;
  compareAtPrice: number | null;
  ingredients: string;
  howToUse: string;
  isNew: boolean;
};

const SKIN_TYPES = ["oily", "dry", "combination", "sensitive"];

export default function ProductForm({ product }: { product?: ProductInitial }) {
  const [pending, start] = useTransition();
  const [error, setError] = useState<string>();

  const input =
    "min-h-11 w-full rounded-lg border border-cocoa/30 bg-cream px-3 py-2";
  const label = "mb-1 block text-sm font-semibold";

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(undefined);
    const fd = new FormData(e.currentTarget);
    start(async () => {
      const res = await saveProduct(product?.id ?? null, fd);
      if (res?.error) setError(res.error);
    });
  }

  return (
    <form onSubmit={onSubmit} className="max-w-2xl space-y-5">
      <div className="flex flex-col gap-5 sm:flex-row">
        <div className="flex-2">
          <label htmlFor="name" className={label}>
            Name
          </label>
          <input
            id="name"
            name="name"
            required
            defaultValue={product?.name}
            className={input}
          />
        </div>
        <div className="flex-1">
          <label htmlFor="type" className={label}>
            Type
          </label>
          <input
            id="type"
            name="type"
            list="product-types"
            required
            placeholder="Serum"
            defaultValue={product?.type}
            className={input}
          />
          <datalist id="product-types">
            {ALL_TYPES.map((t) => (
              <option key={t} value={t} />
            ))}
          </datalist>
        </div>
      </div>

      <div className="flex flex-col gap-5 sm:flex-row">
        <div className="flex-1">
          <label htmlFor="category" className={label}>
            Category
          </label>
          <select
            id="category"
            name="category"
            defaultValue={product?.category ?? "SKINCARE"}
            className={input}
          >
            <option value="SKINCARE">Skincare</option>
            <option value="MAKEUP">Makeup</option>
            <option value="TOOLS">Tools</option>
            <option value="HAIRCARE">Hairs</option>
          </select>
        </div>
        <div className="flex-1">
          <label htmlFor="price" className={label}>
            Price (USD)
          </label>
          <input
            id="price"
            name="price"
            type="number"
            step="0.01"
            min="0.5"
            required
            defaultValue={
              product ? (product.price / 100).toFixed(2) : undefined
            }
            className={input}
          />
        </div>
        <div className="flex-1">
          <label htmlFor="stock" className={label}>
            Stock
          </label>
          <input
            id="stock"
            name="stock"
            type="number"
            min="0"
            required
            defaultValue={product?.stock ?? 50}
            className={input}
          />
        </div>
      </div>
      <div className="flex flex-col gap-5 sm:flex-row">
        <div className="flex-1">
          <label htmlFor="brand" className={label}>
            Brand
          </label>
          <input
            id="brand"
            name="brand"
            placeholder="Glamour"
            defaultValue={product?.brand}
            className={input}
          />
        </div>
        <div className="flex-1">
          <label htmlFor="oldPrice" className={label}>
            Old price (USD, optional)
          </label>
          <input
            id="oldPrice"
            name="oldPrice"
            type="number"
            step="0.01"
            min="0.5"
            placeholder="Only for discounted products"
            defaultValue={
              product?.compareAtPrice
                ? (product.compareAtPrice / 100).toFixed(2)
                : undefined
            }
            className={input}
          />
        </div>
      </div>
      <div>
        <label htmlFor="description" className={label}>
          Description
        </label>
        <textarea
          id="description"
          name="description"
          rows={4}
          required
          defaultValue={product?.description}
          className={input}
        />
      </div>
      <div>
        <label htmlFor="ingredients" className={label}>
          Ingredients (optional)
        </label>
        <textarea
          id="ingredients"
          name="ingredients"
          rows={3}
          defaultValue={product?.ingredients}
          className={input}
        />
      </div>

      <div>
        <label htmlFor="howToUse" className={label}>
          How to use (optional, one step per line)
        </label>
        <textarea
          id="howToUse"
          name="howToUse"
          rows={4}
          defaultValue={product?.howToUse}
          className={input}
        />
      </div>

      <fieldset>
        <legend className={label}>Skin types</legend>
        <div className="flex flex-wrap gap-x-6 gap-y-1 text-sm">
          {SKIN_TYPES.map((s) => (
            <label
              key={s}
              className="flex items-center gap-2 py-1.5 capitalize"
            >
              <input
                type="checkbox"
                name="skinTypes"
                value={s}
                defaultChecked={product?.skinTypes.includes(s)}
              />
              {s}
            </label>
          ))}
        </div>
      </fieldset>

      <div>
        <label htmlFor="images" className={label}>
          Images (one per line: https URL or path like /products/name.jpg)
        </label>
        <textarea
          id="images"
          name="images"
          rows={3}
          defaultValue={product?.images.join("\n")}
          className={input}
        />
      </div>

      <div>
        <label htmlFor="shades" className={label}>
          Shades (optional, one per line: Name #HEX)
        </label>
        <textarea
          id="shades"
          name="shades"
          rows={3}
          placeholder={"Rosewood #A4545C\nCoral #E2725B"}
          defaultValue={product?.shades
            .map((s) => `${s.name} ${s.hex}`)
            .join("\n")}
          className={input}
        />
      </div>

      <label className="flex items-center gap-2 text-sm">
        <input
          type="checkbox"
          name="featured"
          defaultChecked={product?.featured}
        />
        Featured product
      </label>
      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" name="isNew" defaultChecked={product?.isNew} />
        New arrival (shows a `New` badge)
      </label>

      {error && (
        <p role="alert" className="text-sm font-semibold text-red-800">
          {error}
        </p>
      )}

      <button
        disabled={pending}
        className="min-h-12 rounded-full bg-cocoa px-10 text-cream hover:bg-cocoa-deep disabled:opacity-60"
      >
        {pending ? "Saving..." : product ? "Save changes" : "Create product"}
      </button>
    </form>
  );
}
