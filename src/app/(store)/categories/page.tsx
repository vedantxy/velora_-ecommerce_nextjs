import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { getCatalogFacets } from "@/lib/services/product.service";
import { capitalizeLabel } from "@/lib/format";

export const revalidate = 60;

export default async function CategoriesPage() {
  const facets = await getCatalogFacets();

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12 space-y-8">
      <div className="border-b border-[#E6DFD3] pb-5">
        <p className="text-xs font-semibold uppercase tracking-widest text-[#B85D3B]">
          Departments
        </p>
        <h1 className="font-editorial text-4xl font-semibold text-zinc-900 mt-1">
          Explore by Category
        </h1>
        <p className="text-sm text-zinc-600 mt-2">
          Select a department or jump straight into a curated subcategory.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {facets.categories.map((cat) => (
          <div
            key={cat.category}
            className="rounded-3xl border border-[#E6DFD3] bg-white p-7 space-y-5"
          >
            <div className="flex items-center justify-between">
              <div>
                <span className="text-xs font-semibold uppercase tracking-widest text-zinc-400">
                  {cat.count} curated pieces
                </span>
                <h2 className="font-editorial text-3xl font-semibold text-zinc-900 mt-1">
                  {capitalizeLabel(cat.category)}
                </h2>
              </div>
              <Link
                href={`/categories/${cat.category}`}
                className="inline-flex items-center gap-1.5 rounded-full bg-[#18181B] px-4 py-2 text-xs font-semibold text-white hover:bg-[#B85D3B] transition-colors"
              >
                View All <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            <div className="flex flex-wrap gap-2 pt-2">
              {cat.subCategories.map((sub) => (
                <Link
                  key={sub}
                  href={`/categories/${cat.category}/${sub}`}
                  className="rounded-full border border-[#DFD5C5] bg-[#FAF7F2] px-4 py-1.5 text-xs font-medium text-zinc-700 hover:border-[#B85D3B] hover:text-[#B85D3B] transition-colors"
                >
                  {capitalizeLabel(sub)}
                </Link>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
