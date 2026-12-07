"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import {
  ChevronDown,
  Heart,
  LogOut,
  Menu,
  Package,
  Search,
  ShieldCheck,
  ShoppingBag,
  User as UserIcon,
  X,
} from "lucide-react";
import { useCartStore } from "@/lib/stores/cart.store";
import { useWishlistStore } from "@/lib/stores/wishlist.store";
import { useClientSession } from "@/hooks/useClientSession";
import { signOut } from "next-auth/react";

const NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/products", label: "Shop" },
  { href: "/categories", label: "Categories" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
];

export function NavbarClient() {
  const { user, loading: sessionLoading } = useClientSession();
  const pathname = usePathname();
  const router = useRouter();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");

  const items = useCartStore((s) => s.items);
  const hasHydrated = useCartStore((s) => s.hasHydrated);
  const resetLocalCartOnLogout = useCartStore((s) => s.resetLocalCartOnLogout);

  const wishlistIds = useWishlistStore((s) => s.productIds);
  const wishlistHydrated = useWishlistStore((s) => s.hasHydrated);

  const cartCount = hasHydrated
    ? items.reduce((sum, item) => sum + item.quantity, 0)
    : 0;
  const wishlistCount = wishlistHydrated ? wishlistIds.length : 0;

  function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = searchTerm.trim();
    if (trimmed) {
      router.push(`/products?search=${encodeURIComponent(trimmed)}`);
    } else {
      router.push("/products");
    }
    setMobileOpen(false);
  }

  async function handleLogout() {
    setUserMenuOpen(false);
    setMobileOpen(false);
    resetLocalCartOnLogout();
    await signOut({ redirect: false });
    window.dispatchEvent(new Event("velora-auth-changed"));
    router.push("/");
    router.refresh();
  }

  function isActive(href: string) {
    if (href === "/") return pathname === "/";
    return pathname === href || pathname.startsWith(`${href}/`);
  }

  return (
    <header className="sticky top-0 z-40 border-b border-[#E6DFD3] bg-[#FAF7F2]/95 backdrop-blur-md">
      <div className="bg-[#18181B] text-[#FAF7F2] text-xs py-1.5 px-4 text-center tracking-wide">
        Complimentary delivery on orders over ₹2,000 · Cash on Delivery available nationwide
      </div>

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between gap-4">
          {/* Logo */}
          <Link
            href="/"
            className="flex items-center shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#B85D3B] rounded-lg"
          >
            <Image
              src="/images/velora-logo.svg"
              alt="Velora Storefront"
              width={148}
              height={36}
              priority
              className="h-9 w-auto"
            />
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center gap-1" aria-label="Main navigation">
            {NAV_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={`px-3.5 py-2 rounded-full text-sm font-medium transition-colors ${
                  isActive(link.href)
                    ? "bg-[#18181B] text-[#FAF7F2]"
                    : "text-zinc-700 hover:bg-[#EFE7DA] hover:text-zinc-900"
                }`}
              >
                {link.label}
              </Link>
            ))}
          </nav>

          {/* Search Bar (Desktop) */}
          <form
            onSubmit={handleSearch}
            className="hidden lg:flex items-center relative w-64"
            role="search"
          >
            <Search className="h-4 w-4 text-zinc-400 absolute left-3 pointer-events-none" />
            <input
              type="search"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search curated goods..."
              aria-label="Search products"
              className="w-full rounded-full border border-[#DFD5C5] bg-white pl-9 pr-4 py-1.5 text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-[#B85D3B] focus:outline-none"
            />
          </form>

          {/* Actions */}
          <div className="flex items-center gap-2 sm:gap-3">
            <Link
              href="/wishlist"
              aria-label="Wishlist"
              className="relative inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#E6DFD3] bg-white text-zinc-700 hover:border-zinc-400 hover:text-zinc-900 transition-colors"
            >
              <Heart className="h-4.5 w-4.5" />
              {wishlistHydrated && wishlistCount > 0 && (
                <span className="absolute -top-1 -right-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-[#B85D3B] px-1 text-[11px] font-semibold text-white">
                  {wishlistCount}
                </span>
              )}
            </Link>

            <Link
              href="/cart"
              aria-label="Shopping cart"
              className="relative inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#E6DFD3] bg-white text-zinc-700 hover:border-zinc-400 hover:text-zinc-900 transition-colors"
            >
              <ShoppingBag className="h-4.5 w-4.5" />
              {hasHydrated && cartCount > 0 && (
                <span
                  data-testid="cart-badge"
                  className="absolute -top-1 -right-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-[#18181B] px-1 text-[11px] font-semibold text-white"
                >
                  {cartCount}
                </span>
              )}
            </Link>

            {sessionLoading ? (
              <div className="hidden sm:block h-9 w-28 rounded-full bg-[#EFE7DA] animate-pulse" />
            ) : user ? (
              <div className="relative hidden sm:block">
                <button
                  type="button"
                  onClick={() => setUserMenuOpen((prev) => !prev)}
                  className="inline-flex items-center gap-2 rounded-full border border-[#DFD5C5] bg-white px-3 py-1.5 text-sm font-medium text-zinc-800 hover:bg-[#F2ECE1] transition-colors"
                >
                  <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#18181B] text-xs font-semibold text-white">
                    {user.name.charAt(0).toUpperCase()}
                  </span>
                  <span className="max-w-[100px] truncate">{user.name}</span>
                  <ChevronDown className="h-3.5 w-3.5 text-zinc-500" />
                </button>

                {userMenuOpen && (
                  <div
                    className="absolute right-0 mt-2 w-56 rounded-2xl border border-[#E6DFD3] bg-white p-2 shadow-xl"
                    onMouseLeave={() => setUserMenuOpen(false)}
                  >
                    <div className="px-3 py-2 border-b border-[#F2ECE1]">
                      <p className="text-xs font-semibold text-zinc-900 truncate">
                        {user.name}
                      </p>
                      <p className="text-[11px] text-zinc-500 truncate">
                        {user.email}
                      </p>
                    </div>

                    <div className="py-1">
                      {user.role === "ADMIN" && (
                        <Link
                          href="/admin"
                          onClick={() => setUserMenuOpen(false)}
                          className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium text-indigo-700 hover:bg-indigo-50"
                        >
                          <ShieldCheck className="h-4 w-4" />
                          Admin Panel
                        </Link>
                      )}
                      <Link
                        href="/orders"
                        onClick={() => setUserMenuOpen(false)}
                        className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm text-zinc-700 hover:bg-[#FAF7F2]"
                      >
                        <Package className="h-4 w-4" />
                        My Orders
                      </Link>
                      <Link
                        href="/wishlist"
                        onClick={() => setUserMenuOpen(false)}
                        className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm text-zinc-700 hover:bg-[#FAF7F2]"
                      >
                        <Heart className="h-4 w-4" />
                        Wishlist
                      </Link>
                      <Link
                        href="/account"
                        onClick={() => setUserMenuOpen(false)}
                        className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm text-zinc-700 hover:bg-[#FAF7F2]"
                      >
                        <UserIcon className="h-4 w-4" />
                        Profile & Account
                      </Link>
                    </div>

                    <div className="border-t border-[#F2ECE1] pt-1">
                      <button
                        type="button"
                        onClick={handleLogout}
                        className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium text-rose-700 hover:bg-rose-50"
                      >
                        <LogOut className="h-4 w-4" />
                        Logout
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="hidden sm:flex items-center gap-2">
                <Link
                  href="/login"
                  className="rounded-full px-4 py-2 text-sm font-medium text-zinc-700 hover:bg-[#EFE7DA] transition-colors"
                >
                  Login
                </Link>
                <Link
                  href="/register"
                  className="rounded-full bg-[#18181B] px-4 py-2 text-sm font-medium text-[#FAF7F2] hover:bg-[#B85D3B] transition-colors"
                >
                  Register
                </Link>
              </div>
            )}

            {/* Mobile toggle */}
            <button
              type="button"
              onClick={() => setMobileOpen((p) => !p)}
              aria-label="Toggle navigation menu"
              className="md:hidden inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#E6DFD3] bg-white text-zinc-800"
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="md:hidden border-t border-[#E6DFD3] bg-white px-4 py-4 space-y-4">
          <form onSubmit={handleSearch} className="relative">
            <Search className="h-4 w-4 text-zinc-400 absolute left-3 top-2.5" />
            <input
              type="search"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search products..."
              className="w-full rounded-xl border border-[#E6DFD3] bg-[#FAF7F2] pl-9 pr-4 py-2 text-sm"
            />
          </form>

          <div className="flex flex-col gap-1">
            {NAV_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className={`rounded-xl px-3 py-2 text-sm font-medium ${
                  isActive(link.href)
                    ? "bg-[#18181B] text-white"
                    : "text-zinc-700 hover:bg-[#FAF7F2]"
                }`}
              >
                {link.label}
              </Link>
            ))}
          </div>

          <div className="border-t border-[#F2ECE1] pt-3 space-y-1">
            {sessionLoading ? (
              <div className="hidden sm:block h-9 w-28 rounded-full bg-[#EFE7DA] animate-pulse" />
            ) : user ? (
              <>
                {user.role === "ADMIN" && (
                  <Link
                    href="/admin"
                    onClick={() => setMobileOpen(false)}
                    className="block rounded-xl px-3 py-2 text-sm font-semibold text-indigo-700 hover:bg-indigo-50"
                  >
                    Admin Panel
                  </Link>
                )}
                <Link
                  href="/orders"
                  onClick={() => setMobileOpen(false)}
                  className="block rounded-xl px-3 py-2 text-sm text-zinc-700 hover:bg-[#FAF7F2]"
                >
                  My Orders
                </Link>
                <Link
                  href="/account"
                  onClick={() => setMobileOpen(false)}
                  className="block rounded-xl px-3 py-2 text-sm text-zinc-700 hover:bg-[#FAF7F2]"
                >
                  Profile
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="block w-full text-left rounded-xl px-3 py-2 text-sm font-medium text-rose-700 hover:bg-rose-50"
                >
                  Logout
                </button>
              </>
            ) : (
              <div className="flex gap-2">
                <Link
                  href="/login"
                  onClick={() => setMobileOpen(false)}
                  className="flex-1 text-center rounded-xl border border-[#DFD5C5] py-2 text-sm font-medium"
                >
                  Login
                </Link>
                <Link
                  href="/register"
                  onClick={() => setMobileOpen(false)}
                  className="flex-1 text-center rounded-xl bg-[#18181B] text-white py-2 text-sm font-medium"
                >
                  Register
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
