import Link from "next/link";
import { listProducts } from "@/lib/services/product.service";
import { ProductCard } from "@/components/store/ProductCard";
import { capitalizeLabel } from "@/lib/format";

export const revalidate = 60;

interface ProductsPageProps {
  searchParams: Promise<{
    search?: string;
    page?: string;
    sort?: string;
    category?: string;
    subCategory?: string;
    brand?: string;
    minPrice?: string;
    maxPrice?: string;
  }>;
}

export default async function ProductsPage({ searchParams }: ProductsPageProps) {
  const params = await searchParams;
  const page = Math.max(1, Number(params.page) || 1);

  const result = await listProducts({
    search: params.search,
    category: params.category,
    subCategory: params.subCategory,
    brand: params.brand,
    minPrice: params.minPrice ? Number(params.minPrice) : undefined,
    maxPrice: params.maxPrice ? Number(params.maxPrice) : undefined,
    sort: params.sort,
    page,
    limit: 9,
  });

  function buildPageHref(targetPage: number) {
    const qs = new URLSearchParams();
    if (params.search) qs.set("search", params.search);
    if (params.category) qs.set("category", params.category);
    if (params.subCategory) qs.set("subCategory", params.subCategory);
    if (params.brand) qs.set("brand", params.brand);
    if (params.minPrice) qs.set("minPrice", params.minPrice);
    if (params.maxPrice) qs.set("maxPrice", params.maxPrice);
    if (params.sort) qs.set("sort", params.sort);
    if (targetPage > 1) qs.set("page", String(targetPage));
    const str = qs.toString();
    return str ? `/products?${str}` : "/products";
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#E6DFD3] pb-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-[#B85D3B]">
            Curated Catalog
          </p>
          <h1 className="font-editorial text-3xl font-semibold text-zinc-900 mt-1">
            {params.category
              ? `${capitalizeLabel(params.category)}${
                  params.subCategory
                    ? ` / ${capitalizeLabel(params.subCategory)}`
                    : ""
                }`
              : "All Products"}
          </h1>
          {params.search && (
            <p className="text-sm text-zinc-600 mt-1">
              Showing results for &ldquo;{params.search}&rdquo;
            </p>
          )}
        </div>

        <p className="text-xs font-medium text-zinc-500">
          {result.total} product{result.total === 1 ? "" : "s"} found
        </p>
      </div>

      {result.products.length === 0 ? (
        <div className="rounded-2xl border border-[#E6DFD3] bg-white p-12 text-center space-y-3">
          <h2 className="font-editorial text-2xl font-semibold text-zinc-900">
            No matching pieces found
          </h2>
          <p className="text-sm text-zinc-600 max-w-md mx-auto">
            Try clearing one of your active filters or searching with a broader
            keyword.
          </p>
          <Link
            href="/products"
            className="inline-block mt-2 rounded-full bg-[#18181B] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#B85D3B]"
          >
            Reset All Filters
          </Link>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
            {result.products.map((product) => (
              <ProductCard key={product._id} product={product} />
            ))}
          </div>

          {/* Pagination */}
          {result.totalPages > 1 && (
            <nav
              aria-label="Product pagination"
              className="flex items-center justify-center gap-2 pt-4"
            >
              {result.page > 1 && (
                <Link
                  href={buildPageHref(result.page - 1)}
                  className="rounded-full border border-[#DFD5C5] bg-white px-4 py-2 text-xs font-semibold text-zinc-700 hover:bg-[#F2ECE1]"
                >
                  Previous
                </Link>
              )}

              {Array.from({ length: result.totalPages }, (_, i) => i + 1).map(
                (p) => (
                  <Link
                    key={p}
                    href={buildPageHref(p)}
                    aria-current={p === result.page ? "page" : undefined}
                    className={`flex h-9 w-9 items-center justify-center rounded-full text-xs font-semibold transition-colors ${
                      p === result.page
                        ? "bg-[#18181B] text-white"
                        : "border border-[#DFD5C5] bg-white text-zinc-700 hover:bg-[#F2ECE1]"
                    }`}
                  >
                    {p}
                  </Link>
                )
              )}

              {result.page < result.totalPages && (
                <Link
                  href={buildPageHref(result.page + 1)}
                  className="rounded-full border border-[#DFD5C5] bg-white px-4 py-2 text-xs font-semibold text-zinc-700 hover:bg-[#F2ECE1]"
                >
                  Next
                </Link>
              )}
            </nav>
          )}
        </>
      )}
    </div>
  );
}
