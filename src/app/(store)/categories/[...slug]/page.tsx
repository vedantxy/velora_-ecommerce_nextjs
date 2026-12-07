import Link from "next/link";
import { notFound } from "next/navigation";
import { getCatalogFacets, listProducts } from "@/lib/services/product.service";
import { ProductCard } from "@/components/store/ProductCard";
import { capitalizeLabel } from "@/lib/format";

export const revalidate = 60;

export async function generateStaticParams() {
  try {
    const facets = await getCatalogFacets();
    const slugs: { slug: string[] }[] = [];
    for (const cat of facets.categories) {
      slugs.push({ slug: [cat.category] });
      for (const sub of cat.subCategories) {
        slugs.push({ slug: [cat.category, sub] });
      }
    }
    return slugs;
  } catch {
    return [];
  }
}

export default async function CategorySlugPage({
  params,
}: {
  params: Promise<{ slug: string[] }>;
}) {
  const { slug } = await params;
  const [rawCategory, rawSubCategory] = slug;

  if (!rawCategory || slug.length > 2) {
    notFound();
  }

  const category = decodeURIComponent(rawCategory).toLowerCase();
  const subCategory = rawSubCategory
    ? decodeURIComponent(rawSubCategory).toLowerCase()
    : undefined;

  const [facets, result] = await Promise.all([
    getCatalogFacets(),
    listProducts({ category, subCategory, limit: 24 }),
  ]);

  const catInfo = facets.categories.find((c) => c.category === category);

  if (!catInfo && result.products.length === 0) {
    notFound();
  }

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12 space-y-8">
      <div className="space-y-3 border-b border-[#E6DFD3] pb-6">
        <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-xs text-zinc-500">
          <Link href="/categories" className="hover:text-zinc-900">
            Categories
          </Link>
          <span>/</span>
          <Link
            href={`/categories/${category}`}
            className={subCategory ? "hover:text-zinc-900" : "font-semibold text-zinc-900"}
          >
            {capitalizeLabel(category)}
          </Link>
          {subCategory && (
            <>
              <span>/</span>
              <span className="font-semibold text-zinc-900">
                {capitalizeLabel(subCategory)}
              </span>
            </>
          )}
        </nav>

        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <h1 className="font-editorial text-4xl font-semibold text-zinc-900">
            {subCategory
              ? `${capitalizeLabel(subCategory)} in ${capitalizeLabel(category)}`
              : capitalizeLabel(category)}
          </h1>
          <p className="text-xs font-medium text-zinc-500">
            {result.total} item{result.total === 1 ? "" : "s"}
          </p>
        </div>

        {catInfo && (
          <div className="flex flex-wrap gap-2 pt-2">
            <Link
              href={`/categories/${category}`}
              className={`rounded-full px-4 py-1.5 text-xs font-semibold transition-colors ${
                !subCategory
                  ? "bg-[#18181B] text-white"
                  : "border border-[#DFD5C5] bg-white text-zinc-700 hover:bg-[#F2ECE1]"
              }`}
            >
              All {capitalizeLabel(category)}
            </Link>
            {catInfo.subCategories.map((sub) => (
              <Link
                key={sub}
                href={`/categories/${category}/${sub}`}
                className={`rounded-full px-4 py-1.5 text-xs font-semibold transition-colors ${
                  subCategory === sub
                    ? "bg-[#B85D3B] text-white"
                    : "border border-[#DFD5C5] bg-white text-zinc-700 hover:bg-[#F2ECE1]"
                }`}
              >
                {capitalizeLabel(sub)}
              </Link>
            ))}
          </div>
        )}
      </div>

      {result.products.length === 0 ? (
        <div className="rounded-2xl border border-[#E6DFD3] bg-white p-10 text-center space-y-3">
          <h2 className="font-editorial text-2xl font-semibold text-zinc-900">
            No products in this subcategory yet
          </h2>
          <Link
            href={`/categories/${category}`}
            className="inline-block rounded-full bg-[#18181B] px-5 py-2.5 text-xs font-semibold text-white"
          >
            View All {capitalizeLabel(category)}
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {result.products.map((product) => (
            <ProductCard key={product._id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
}
