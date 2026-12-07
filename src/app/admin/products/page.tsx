import Link from "next/link";
import Image from "next/image";
import { Plus, Star } from "lucide-react";
import { requireAdmin } from "@/lib/auth-helpers";
import { getCatalogFacets, listProducts } from "@/lib/services/product.service";
import { capitalizeLabel, formatCurrency } from "@/lib/format";
import { AdminDeleteProductButton } from "@/components/admin/AdminDeleteProductButton";

export const dynamic = "force-dynamic";

export default async function AdminProductsPage({
  searchParams,
}: {
  searchParams: Promise<{ search?: string; category?: string; page?: string }>;
}) {
  await requireAdmin();
  const params = await searchParams;
  const page = Math.max(1, Number(params.page) || 1);

  const [facets, result] = await Promise.all([
    getCatalogFacets(),
    listProducts({
      search: params.search,
      category: params.category,
      page,
      limit: 10,
      includeInactive: true,
    }),
  ]);

  function buildPageHref(targetPage: number) {
    const qs = new URLSearchParams();
    if (params.search) qs.set("search", params.search);
    if (params.category) qs.set("category", params.category);
    if (targetPage > 1) qs.set("page", String(targetPage));
    const s = qs.toString();
    return s ? `/admin/products?${s}` : "/admin/products";
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            Product Catalog
          </h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Create, edit, archive, and manage inventory levels.
          </p>
        </div>

        <Link
          href="/admin/products/new"
          className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-xs font-semibold text-white hover:bg-indigo-700"
        >
          <Plus className="h-4 w-4" />
          Add Product
        </Link>
      </div>

      {/* Filters */}
      <form
        action="/admin/products"
        method="get"
        className="flex flex-wrap items-center gap-3 rounded-2xl border border-slate-200 bg-white p-4"
      >
        <input
          type="search"
          name="search"
          defaultValue={params.search ?? ""}
          placeholder="Search name or brand..."
          aria-label="Search products"
          className="rounded-xl border border-slate-300 px-3.5 py-2 text-sm flex-1 min-w-[200px] focus:border-indigo-600 focus:outline-none"
        />

        <select
          name="category"
          defaultValue={params.category ?? ""}
          aria-label="Filter by category"
          className="rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:border-indigo-600 focus:outline-none"
        >
          <option value="">All Categories</option>
          {facets.categories.map((c) => (
            <option key={c.category} value={c.category}>
              {capitalizeLabel(c.category)}
            </option>
          ))}
        </select>

        <button
          type="submit"
          className="rounded-xl bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-700"
        >
          Filter
        </button>

        {(params.search || params.category) && (
          <Link
            href="/admin/products"
            className="text-xs font-semibold text-slate-500 hover:text-slate-900"
          >
            Reset
          </Link>
        )}
      </form>

      {/* Products Table */}
      <div className="rounded-2xl border border-slate-200 bg-white overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase text-slate-500 border-b border-slate-200">
              <tr>
                <th className="px-5 py-3">Product</th>
                <th className="px-5 py-3">Category</th>
                <th className="px-5 py-3">Price</th>
                <th className="px-5 py-3">Stock</th>
                <th className="px-5 py-3">Rating</th>
                <th className="px-5 py-3">Status</th>
                <th className="px-5 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {result.products.map((product) => (
                <tr key={product._id} className="hover:bg-slate-50/70">
                  <td className="px-5 py-3.5">
                    <div className="flex items-center gap-3">
                      <div className="relative h-11 w-12 shrink-0 overflow-hidden rounded-lg border border-slate-200 bg-slate-100">
                        <Image
                          src={product.images[0] || "/images/velora-logo.svg"}
                          alt={product.name}
                          fill
                          className="object-cover"
                        />
                      </div>
                      <div className="min-w-0">
                        <p className="font-semibold text-slate-900 text-xs truncate max-w-[220px]">
                          {product.name}
                        </p>
                        <p className="text-[11px] text-slate-500">
                          {product.brand}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="px-5 py-3.5 text-xs text-slate-600">
                    {capitalizeLabel(product.category)} /{" "}
                    {capitalizeLabel(product.subCategory)}
                  </td>
                  <td className="px-5 py-3.5 font-mono text-xs font-semibold text-slate-900">
                    {formatCurrency(product.price)}
                  </td>
                  <td className="px-5 py-3.5">
                    <span
                      className={`rounded-full px-2.5 py-0.5 font-mono text-xs font-semibold ${
                        product.stock === 0
                          ? "bg-rose-100 text-rose-700"
                          : product.stock <= 5
                          ? "bg-amber-100 text-amber-800"
                          : "bg-emerald-50 text-emerald-700"
                      }`}
                    >
                      {product.stock}
                    </span>
                  </td>
                  <td className="px-5 py-3.5 text-xs text-slate-700">
                    <span className="inline-flex items-center gap-1">
                      <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                      {product.rating.toFixed(1)} ({product.numReviews})
                    </span>
                  </td>
                  <td className="px-5 py-3.5">
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                        product.isActive
                          ? "bg-emerald-100 text-emerald-800"
                          : "bg-slate-200 text-slate-600"
                      }`}
                    >
                      {product.isActive ? "Active" : "Inactive"}
                    </span>
                  </td>
                  <td className="px-5 py-3.5 text-right space-x-2">
                    <Link
                      href={`/admin/products/${product._id}/edit`}
                      className="inline-flex rounded-lg border border-slate-300 px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                    >
                      Edit
                    </Link>
                    <AdminDeleteProductButton
                      productId={product._id}
                      productName={product.name}
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {result.totalPages > 1 && (
        <div className="flex items-center justify-center gap-2">
          {Array.from({ length: result.totalPages }, (_, i) => i + 1).map(
            (p) => (
              <Link
                key={p}
                href={buildPageHref(p)}
                className={`flex h-8 w-8 items-center justify-center rounded-lg text-xs font-semibold ${
                  p === result.page
                    ? "bg-indigo-600 text-white"
                    : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-100"
                }`}
              >
                {p}
              </Link>
            )
          )}
        </div>
      )}
    </div>
  );
}
