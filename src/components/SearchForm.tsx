import { Search } from "lucide-react";

export default function SearchForm({ id, className = "" }: { id: string; className?: string }) {
  return (
    <form action="/shop" method="get" role="search" className={className}>
      <label htmlFor={id} className="sr-only">
        Search products
      </label>
      <div className="relative">
        <Search
          size={18}
          aria-hidden="true"
          className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2"
        />
        <input
          id={id}
          name="q"
          type="search"
          placeholder="Search products..."
          className="min-h-10 w-full rounded-full border border-cocoa/30 bg-cream pl-11 pr-4 text-sm transition duration-200 focus:border-cocoa"
        />
      </div>
    </form>
  );
}
