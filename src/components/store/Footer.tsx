import Link from "next/link";
import Image from "next/image";

export function Footer() {
  return (
    <footer className="mt-auto border-t border-[#E6DFD3] bg-[#F2ECE1] text-zinc-800">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-4">
          <div className="space-y-3">
            <Image
              src="/images/velora-logo.svg"
              alt="Velora"
              width={136}
              height={34}
              className="h-8 w-auto"
            />
            <p className="text-sm text-zinc-600 leading-relaxed">
              Curated modern goods across electronics, tailored outerwear, home
              lighting, and heritage accessories. Pay seamlessly on delivery.
            </p>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-widest text-zinc-500 mb-3">
              Departments
            </h3>
            <ul className="space-y-2 text-sm">
              <li>
                <Link href="/categories/electronics" className="hover:text-[#B85D3B]">
                  Electronics
                </Link>
              </li>
              <li>
                <Link href="/categories/fashion" className="hover:text-[#B85D3B]">
                  Fashion &amp; Footwear
                </Link>
              </li>
              <li>
                <Link href="/categories/home" className="hover:text-[#B85D3B]">
                  Home &amp; Lighting
                </Link>
              </li>
              <li>
                <Link href="/categories/accessories" className="hover:text-[#B85D3B]">
                  Watches &amp; Eyewear
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-widest text-zinc-500 mb-3">
              Customer Care
            </h3>
            <ul className="space-y-2 text-sm">
              <li>
                <Link href="/orders" className="hover:text-[#B85D3B]">
                  Track My Orders
                </Link>
              </li>
              <li>
                <Link href="/wishlist" className="hover:text-[#B85D3B]">
                  Saved Wishlist
                </Link>
              </li>
              <li>
                <Link href="/cart" className="hover:text-[#B85D3B]">
                  Shopping Cart
                </Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-[#B85D3B]">
                  Contact Concierge
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-widest text-zinc-500 mb-3">
              Atelier House
            </h3>
            <ul className="space-y-2 text-sm">
              <li>
                <Link href="/about" className="hover:text-[#B85D3B]">
                  Our Story
                </Link>
              </li>
              <li>
                <Link href="/terms" className="hover:text-[#B85D3B]">
                  Terms &amp; 7-Day Returns
                </Link>
              </li>
              <li className="pt-2">
                <span className="inline-flex items-center rounded-full border border-[#D8CFC0] bg-white px-3 py-1 text-xs font-medium text-zinc-700">
                  Cash on Delivery Verified
                </span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 border-t border-[#E0D6C6] pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-zinc-500">
          <p>&copy; {new Date().getFullYear()} Velora Atelier Commerce. All rights reserved.</p>
          <p>Crafted with Next.js App Router, MongoDB &amp; Auth.js</p>
        </div>
      </div>
    </footer>
  );
}
