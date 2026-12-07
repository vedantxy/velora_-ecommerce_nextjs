"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { RotateCcw, Search } from "lucide-react";
import type { CatalogFacets } from "@/lib/services/product.service";
import { capitalizeLabel } from "@/lib/format";

interface ProductFiltersSidebarProps {
  facets: CatalogFacets;
}

export function ProductFiltersSidebar({ facets }: ProductFiltersSidebarProps) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const activeCategory = searchParams.get("category") ?? "";
  const activeSubCategory = searchParams.get("subCategory") ?? "";
  const activeBrand = searchParams.get("brand") ?? "";
  const activeSort = searchParams.get("sort") ?? "newest";

  const [search, setSearch] = useState(searchParams.get("search") ?? "");
  const [minPrice, setMinPrice] = useState(searchParams.get("minPrice") ?? "");
  const [maxPrice, setMaxPrice] = useState(searchParams.get("maxPrice") ?? "");

  function navigateWithParams(updates: Record<string, string | null>) {
    const params = new URLSearchParams(searchParams.toString());
    for (const [k, v] of Object.entries(updates)) {
      if (v === null || v === "") {
        params.delete(k);
      } else {
        params.set(k, v);
      }
    }
    params.delete("page"); // reset pagination when filters change
    const qs = params.toString();
    router.push(qs ? `/products?${qs}` : "/products");
  }

  function handleSearchAndPriceSubmit(e: React.FormEvent) {
    e.preventDefault();
    navigateWithParams({
      search: search.trim() || null,
      minPrice: minPrice.trim() || null,
      maxPrice: maxPrice.trim() || null,
    });
  }

  function handleReset() {
    setSearch("");
    setMinPrice("");
    setMaxPrice("");
    router.push("/products");
  }

  return (
    <aside className="rounded-2xl border border-[#E6DFD3] bg-white p-5 space-y-6">
      <div className="flex items-center justify-between border-b border-[#F2ECE1] pb-3">
        <h2 className="font-editorial text-xl font-semibold text-zinc-900">
          Refine Catalog
        </h2>
        <button
          type="button"
          onClick={handleReset}
          className="inline-flex items-center gap-1 text-xs font-medium text-zinc-500 hover:text-[#B85D3B]"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          Reset
        </button>
      </div>

      {/* Search + Price Form */}
      <form onSubmit={handleSearchAndPriceSubmit} className="space-y-4">
        <div>
          <label
            htmlFor="filter-search"
            className="block text-xs font-semibold uppercase tracking-wider text-zinc-500 mb-1.5"
          >
            Keyword
          </label>
          <div className="relative">
            <Search className="h-3.5 w-3.5 text-zinc-400 absolute left-3 top-2.5" />
            <input
              id="filter-search"
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Name, brand, spec..."
              className="w-full rounded-xl border border-[#DFD5C5] bg-[#FAF7F2] pl-8 pr-3 py-2 text-sm focus:border-[#B85D3B] focus:bg-white focus:outline-none"
            />
          </div>
        </div>

        <div>
          <span className="block text-xs font-semibold uppercase tracking-wider text-zinc-500 mb-1.5">
            Price Range (₹)
          </span>
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label htmlFor="min-price" className="sr-only">
                Minimum price
              </label>
              <input
                id="min-price"
                type="number"
                min={0}
                value={minPrice}
                onChange={(e) => setMinPrice(e.target.value)}
                placeholder="Min"
                className="w-full rounded-xl border border-[#DFD5C5] bg-[#FAF7F2] px-3 py-1.5 text-sm focus:border-[#B85D3B] focus:bg-white focus:outline-none"
              />
            </div>
            <div>
              <label htmlFor="max-price" className="sr-only">
                Maximum price
              </label>
              <input
                id="max-price"
                type="number"
                min={0}
                value={maxPrice}
                onChange={(e) => setMaxPrice(e.target.value)}
                placeholder="Max"
                className="w-full rounded-xl border border-[#DFD5C5] bg-[#FAF7F2] px-3 py-1.5 text-sm focus:border-[#B85D3B] focus:bg-white focus:outline-none"
              />
            </div>
          </div>
        </div>

        <button
          type="submit"
          className="w-full rounded-xl bg-[#18181B] py-2 text-xs font-semibold uppercase tracking-wider text-white hover:bg-[#B85D3B] transition-colors"
        >
          Apply Filters
        </button>
      </form>

      {/* Sort */}
      <div>
        <label
          htmlFor="filter-sort"
          className="block text-xs font-semibold uppercase tracking-wider text-zinc-500 mb-1.5"
        >
          Sort By
        </label>
        <select
          id="filter-sort"
          value={activeSort}
          onChange={(e) => navigateWithParams({ sort: e.target.value })}
          className="w-full rounded-xl border border-[#DFD5C5] bg-[#FAF7F2] px-3 py-2 text-sm focus:border-[#B85D3B] focus:outline-none"
        >
          <option value="newest">Newest Arrivals</option>
          <option value="price-asc">Price: Low to High</option>
          <option value="price-desc">Price: High to Low</option>
          <option value="rating">Top Rated</option>
        </select>
      </div>

      {/* Categories & Subcategories */}
      <div>
        <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-500 mb-2">
          Categories
        </h3>
        <div className="space-y-2">
          <button
            type="button"
            onClick={() =>
              navigateWithParams({ category: null, subCategory: null })
            }
            className={`block w-full text-left rounded-lg px-2.5 py-1.5 text-sm font-medium ${
              !activeCategory
                ? "bg-[#18181B] text-white"
                : "text-zinc-700 hover:bg-[#FAF7F2]"
            }`}
          >
            All Categories
          </button>

          {facets.categories.map((cat) => {
            const isCatActive = activeCategory === cat.category;
            return (
              <div key={cat.category} className="space-y-1">
                <div className="flex items-center justify-between">
                  <button
                    type="button"
                    onClick={() =>
                      navigateWithParams({
                        category: cat.category,
                        subCategory: null,
                      })
                    }
                    className={`flex-1 text-left rounded-lg px-2.5 py-1.5 text-sm font-medium flex items-center justify-between ${
                      isCatActive && !activeSubCategory
                        ? "bg-[#18181B] text-white"
                        : isCatActive
                        ? "bg-[#F2ECE1] text-zinc-900"
                        : "text-zinc-700 hover:bg-[#FAF7F2]"
                    }`}
                  >
                    <span>{capitalizeLabel(cat.category)}</span>
                    <span className="text-xs opacity-70">{cat.count}</span>
                  </button>
                  <Link
                    href={`/categories/${cat.category}`}
                    title={`Browse ${cat.category} collection`}
                    className="ml-1 text-[11px] text-zinc-400 hover:text-[#B85D3B] px-1"
                  >
                    ↗
                  </Link>
                </div>

                <div className="pl-3 space-y-0.5">
                  {cat.subCategories.map((sub) => {
                    const isSubActive =
                      isCatActive && activeSubCategory === sub;
                    return (
                      <button
                        key={sub}
                        type="button"
                        onClick={() =>
                          navigateWithParams({
                            category: cat.category,
                            subCategory: sub,
                          })
                        }
                        className={`block w-full text-left rounded-md px-2.5 py-1 text-xs transition-colors ${
                          isSubActive
                            ? "bg-[#B85D3B] font-semibold text-white"
                            : "text-zinc-600 hover:bg-[#FAF7F2] hover:text-zinc-900"
                        }`}
                      >
                        {capitalizeLabel(sub)}
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Brands */}
      <div>
        <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-500 mb-2">
          Brands
        </h3>
        <div className="flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => navigateWithParams({ brand: null })}
            className={`rounded-full border px-3 py-1 text-xs font-medium ${
              !activeBrand
                ? "border-[#18181B] bg-[#18181B] text-white"
                : "border-[#DFD5C5] text-zinc-700 hover:bg-[#FAF7F2]"
            }`}
          >
            All
          </button>
          {facets.brands.map((brand) => {
            const active =
              activeBrand.toLowerCase() === brand.toLowerCase();
            return (
              <button
                key={brand}
                type="button"
                onClick={() => navigateWithParams({ brand })}
                className={`rounded-full border px-3 py-1 text-xs font-medium transition-colors ${
                  active
                    ? "border-[#18181B] bg-[#18181B] text-white"
                    : "border-[#DFD5C5] text-zinc-700 hover:bg-[#FAF7F2]"
                }`}
              >
                {brand}
              </button>
            );
          })}
        </div>
      </div>
    </aside>
  );
}
