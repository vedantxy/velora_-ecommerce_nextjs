"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Heart, Package, ShoppingBag, User } from "lucide-react";

const ACCOUNT_LINKS = [
  { href: "/orders", label: "My Orders", icon: Package },
  { href: "/wishlist", label: "Wishlist", icon: Heart },
  { href: "/account", label: "Profile", icon: User },
  { href: "/checkout", label: "Checkout", icon: ShoppingBag },
];

export function AccountSidebarClient({
  userName,
  userEmail,
}: {
  userName: string;
  userEmail: string;
}) {
  const pathname = usePathname();

  return (
    <aside className="rounded-2xl border border-[#E6DFD3] bg-white p-5 space-y-5">
      <div className="border-b border-[#F2ECE1] pb-4">
        <p className="text-xs font-semibold uppercase tracking-widest text-[#B85D3B]">
          Customer Account
        </p>
        <p className="font-editorial text-xl font-semibold text-zinc-900 mt-1 truncate">
          {userName}
        </p>
        <p className="text-xs text-zinc-500 truncate">{userEmail}</p>
      </div>

      <nav aria-label="Account navigation" className="space-y-1">
        {ACCOUNT_LINKS.map((item) => {
          const active =
            pathname === item.href || pathname.startsWith(`${item.href}/`);
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors ${
                active
                  ? "bg-[#18181B] text-white"
                  : "text-zinc-700 hover:bg-[#FAF7F2]"
              }`}
            >
              <Icon className="h-4 w-4" />
              {item.label}
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}
