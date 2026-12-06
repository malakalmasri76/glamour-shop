import Link from "next/link";
import { connection } from "next/server";
import { Heart, LayoutDashboard, LogOut, User } from "lucide-react";
import { auth } from "@/auth";
import { logout } from "@/app/actions/auth";

const row =
  "flex min-h-12 w-full items-center justify-center gap-3 rounded-full px-5 font-medium transition duration-200 active:scale-[0.98]";

export default async function MobileAccount() {
  await connection();
  const session = await auth();

  if (!session?.user) {
    return (
      <div className="space-y-3">
        <Link
          href="/login"
          className={`${row} bg-cocoa text-cream hover:bg-cocoa-deep`}
        >
          <User size={18} aria-hidden="true" />
          Log in
        </Link>
        <p className="text-center text-sm">
          New here?{" "}
          <Link href="/register" className="underline">
            Create an account
          </Link>
        </p>
      </div>
    );
  }

  const name = session.user.name ?? "Account";

  return (
    <div className="space-y-3">
      <div className="mb-4 flex items-center gap-3">
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-blush font-semibold text-cocoa-deep">
          {name[0]?.toUpperCase()}
        </span>
        <div className="min-w-0">
          <div className="truncate font-semibold">{name}</div>
          <div className="truncate text-sm">{session.user.email}</div>
        </div>
        <Link
          href="/wishlist"
          className={`${row} border border-cocoa/30 hover:bg-sand`}
        >
          <Heart size={18} aria-hidden="true" />
          Wishlist
        </Link>
      </div>

      {session.user.role === "ADMIN" && (
        <Link
          href="/admin"
          className={`${row} bg-cocoa text-cream hover:bg-cocoa-deep`}
        >
          <LayoutDashboard size={18} aria-hidden="true" />
          Admin dashboard
        </Link>
      )}

      <form action={logout}>
        <button
          type="submit"
          className={`${row} border border-cocoa/30 hover:bg-sand`}
        >
          <LogOut size={18} aria-hidden="true" />
          Log out
        </button>
      </form>
    </div>
  );
}
