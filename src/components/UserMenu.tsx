import Link from "next/link";
import { connection } from "next/server";
import { LayoutDashboard, LogOut, User } from "lucide-react";
import { auth } from "@/auth";
import { logout } from "@/app/actions/auth";

const pill =
  "inline-flex min-h-10 items-center gap-2 rounded-full px-4 text-sm font-medium transition duration-200 active:scale-95";

export default async function UserMenu() {
  await connection();
  const session = await auth();

  if (!session?.user) {
    return (
      <Link
        href="/login"
        className={`${pill} border border-cocoa/30 hover:border-cocoa hover:bg-cocoa hover:text-cream`}
      >
        <User size={18} aria-hidden="true" />
        Log in
      </Link>
    );
  }

  const name = session.user.name?.split(" ")[0] ?? "Account";
  const initial = name[0]?.toUpperCase() ?? "?";

  return (
    <div className="flex items-center gap-2">
      {session.user.role === "ADMIN" && (
        <Link
          href="/admin"
          aria-label="Admin dashboard"
          className={`${pill} bg-cocoa text-cream hover:bg-cocoa-deep`}
        >
          <LayoutDashboard size={18} aria-hidden="true" />
          <span className="hidden sm:inline">Admin</span>
        </Link>
      )}

      <span className="hidden items-center gap-2 rounded-full bg-sand py-1 pl-1 pr-4 text-sm font-medium sm:inline-flex">
        <span className="flex h-8 w-8 items-center justify-center rounded-full bg-blush font-semibold text-cocoa-deep">
          {initial}
        </span>
        {name}
      </span>

      <form action={logout}>
        <button
          type="submit"
          aria-label="Log out"
          title="Log out"
          className="flex h-10 w-10 items-center justify-center rounded-full border border-cocoa/30 transition duration-200 hover:border-cocoa hover:bg-cocoa hover:text-cream active:scale-95"
        >
          <LogOut size={18} aria-hidden="true" />
        </button>
      </form>
    </div>
  );
}