import Link from "next/link";
import Image from "next/image";
import {
  ArrowRight,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Truck,
} from "lucide-react";
import { getHomeShowcaseData } from "@/lib/services/product.service";
import { ProductCard } from "@/components/store/ProductCard";
import { capitalizeLabel } from "@/lib/format";

export const revalidate = 60;

export default async function HomePage() {
  const { featured, newArrivals, categories } = await getHomeShowcaseData();

  return (
    <div className="space-y-20 pb-20">
      {/* Editorial Hero */}
      <section className="relative overflow-hidden border-b border-[#E6DFD3] bg-[#EFE7DA]/70">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-14 lg:py-20">
          <div className="grid items-center gap-12 lg:grid-cols-2">
            <div className="space-y-6">
              <div className="inline-flex items-center gap-2 rounded-full border border-[#D8CFC0] bg-white/80 px-3.5 py-1.5 text-xs font-semibold uppercase tracking-widest text-[#B85D3B]">
                <Sparkles className="h-3.5 w-3.5" />
                Atelier Collection 2026
              </div>

              <h1 className="font-editorial text-4xl sm:text-5xl lg:text-6xl font-semibold tracking-tight text-zinc-900 leading-[1.08]">
                Objects crafted for enduring daily utility.
              </h1>

              <p className="max-w-xl text-base sm:text-lg text-zinc-600 leading-relaxed">
                Explore precision electronics, Italian wool outerwear, sculptural
                home lighting, and mechanical timepieces — curated under one roof
                with transparent Cash on Delivery.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <Link
                  href="/products"
                  className="inline-flex items-center gap-2 rounded-full bg-[#18181B] px-7 py-3.5 text-sm font-semibold text-[#FAF7F2] hover:bg-[#B85D3B] transition-colors"
                >
                  Shop Collection
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/categories"
                  className="inline-flex items-center gap-2 rounded-full border border-[#D5C9B6] bg-white px-7 py-3.5 text-sm font-semibold text-zinc-800 hover:bg-[#F2ECE1] transition-colors"
                >
                  Browse Categories
                </Link>
              </div>
            </div>

            <div className="relative mx-auto w-full max-w-lg">
              <div className="relative aspect-[640/520] overflow-hidden rounded-3xl border border-[#DFD5C5] shadow-2xl bg-white p-8">
                <Image
                  src="/images/hero-showcase.webp"
                  alt="Velora Luxury Timepiece Showcase"
                  fill
                  priority
                  className="object-contain p-8"
                />
                <div className="absolute bottom-5 left-5 right-5 flex items-center justify-between rounded-2xl border border-[#E6DFD3] bg-[#FAF7F2]/95 px-4 py-3 backdrop-blur-sm">
                  <div>
                    <p className="text-[10px] font-semibold uppercase tracking-widest text-[#B85D3B]">
                      Flagship Edition
                    </p>
                    <p className="font-editorial text-lg font-semibold text-zinc-900">
                      Master Collection &amp; Studio Gear
                    </p>
                  </div>
                  <Link
                    href="/products"
                    className="rounded-full bg-[#18181B] px-4 py-2 text-xs font-semibold text-white hover:bg-[#B85D3B] transition-colors"
                  >
                    Explore
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Trust Pillars */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            {
              icon: Truck,
              title: "Complimentary Shipping",
              desc: "Free express delivery on orders ₹2,000+",
            },
            {
              icon: ShieldCheck,
              title: "Cash on Delivery",
              desc: "Inspect at your doorstep, pay in cash",
            },
            {
              icon: RotateCcw,
              title: "7-Day Easy Returns",
              desc: "Hassle-free returns within 7 days of delivery",
            },
            {
              icon: Sparkles,
              title: "Verified Reviews",
              desc: "Feedback strictly from confirmed buyers",
            },
          ].map((item) => (
            <div
              key={item.title}
              className="flex items-start gap-3.5 rounded-2xl border border-[#E6DFD3] bg-white p-5"
            >
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#F2ECE1] text-[#B85D3B]">
                <item.icon className="h-5 w-5" />
              </div>
              <div>
                <h2 className="text-sm font-semibold text-zinc-900">
                  {item.title}
                </h2>
                <p className="text-xs text-zinc-500 mt-0.5">{item.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Curated Categories */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-6">
        <div className="flex items-end justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-[#B85D3B]">
              Departments
            </p>
            <h2 className="font-editorial text-3xl font-semibold text-zinc-900 mt-1">
              Shop by Category
            </h2>
          </div>
          <Link
            href="/categories"
            className="text-sm font-semibold text-zinc-700 hover:text-[#B85D3B] inline-flex items-center gap-1"
          >
            All categories <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {categories.map((cat) => (
            <Link
              key={cat.category}
              href={`/categories/${cat.category}`}
              className="group rounded-2xl border border-[#E6DFD3] bg-white p-6 transition-all hover:-translate-y-0.5 hover:border-[#B85D3B] hover:shadow-md"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-widest text-zinc-400">
                  {cat.count} items
                </span>
                <ArrowRight className="h-4 w-4 text-zinc-400 group-hover:text-[#B85D3B] transition-colors" />
              </div>
              <h3 className="mt-4 font-editorial text-2xl font-semibold text-zinc-900 group-hover:text-[#B85D3B]">
                {capitalizeLabel(cat.category)}
              </h3>
              <p className="mt-2 text-xs text-zinc-500">
                {cat.subCategories.map(capitalizeLabel).join(" · ")}
              </p>
            </Link>
          ))}
        </div>
      </section>

      {/* Featured Products */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-6">
        <div className="flex items-end justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-[#B85D3B]">
              Editor&apos;s Picks
            </p>
            <h2 className="font-editorial text-3xl font-semibold text-zinc-900 mt-1">
              Featured Highlights
            </h2>
          </div>
          <Link
            href="/products?sort=rating"
            className="text-sm font-semibold text-zinc-700 hover:text-[#B85D3B] inline-flex items-center gap-1"
          >
            View top rated <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {featured.map((product) => (
            <ProductCard key={product._id} product={product} />
          ))}
        </div>
      </section>

      {/* New Arrivals */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-6">
        <div className="flex items-end justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-[#B85D3B]">
              Just Landed
            </p>
            <h2 className="font-editorial text-3xl font-semibold text-zinc-900 mt-1">
              New Arrivals
            </h2>
          </div>
          <Link
            href="/products?sort=newest"
            className="text-sm font-semibold text-zinc-700 hover:text-[#B85D3B] inline-flex items-center gap-1"
          >
            Explore all <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {newArrivals.map((product) => (
            <ProductCard key={product._id} product={product} />
          ))}
        </div>
      </section>
    </div>
  );
}
