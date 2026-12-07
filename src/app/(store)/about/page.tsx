import Link from "next/link";

export const dynamic = "force-static";

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 py-14 space-y-10">
      <div className="space-y-3 border-b border-[#E6DFD3] pb-6">
        <p className="text-xs font-semibold uppercase tracking-widest text-[#B85D3B]">
          Our Philosophy
        </p>
        <h1 className="font-editorial text-4xl sm:text-5xl font-semibold text-zinc-900">
          Crafted for Longevity, Delivered with Clarity
        </h1>
      </div>

      <div className="space-y-5 text-zinc-700 leading-relaxed">
        <p>
          Velora began as an independent design studio dedicated to curating
          essential objects that balance tactile craft with modern engineering.
          Rather than overwhelming shoppers with thousands of disposable
          listings, we focus on a considered catalog across four core
          departments: Electronics, Tailored Fashion, Home Lighting, and
          Heritage Accessories.
        </p>
        <p>
          Every order on Velora is settled via transparent Cash on Delivery,
          backed by a straightforward 7-day return window and authentic reviews
          written strictly by verified buyers who have received the product.
        </p>
      </div>

      <div className="grid sm:grid-cols-3 gap-5 pt-4">
        {[
          { stat: "4", label: "Curated Departments" },
          { stat: "100%", label: "Verified Buyer Reviews" },
          { stat: "7 Days", label: "Post-Delivery Return Window" },
        ].map((item) => (
          <div
            key={item.label}
            className="rounded-2xl border border-[#E6DFD3] bg-white p-6"
          >
            <p className="font-editorial text-3xl font-bold text-[#B85D3B]">
              {item.stat}
            </p>
            <p className="text-xs font-semibold uppercase tracking-wider text-zinc-500 mt-1">
              {item.label}
            </p>
          </div>
        ))}
      </div>

      <div>
        <Link
          href="/products"
          className="inline-block rounded-full bg-[#18181B] px-6 py-3 text-sm font-semibold text-white hover:bg-[#B85D3B] transition-colors"
        >
          Explore the Collection
        </Link>
      </div>
    </div>
  );
}
