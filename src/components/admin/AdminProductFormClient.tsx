"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowLeft } from "lucide-react";
import {
  productFormSchema,
  type ProductFormValues,
  type ProductParsedValues,
} from "@/lib/validations/product";
import type { ActionResult, ProductDTO } from "@/types";

interface AdminProductFormClientProps {
  mode: "create" | "edit";
  initialProduct?: ProductDTO;
  submitAction: (values: ProductFormValues) => Promise<ActionResult<ProductDTO>>;
}

export function AdminProductFormClient({
  mode,
  initialProduct,
  submitAction,
}: AdminProductFormClientProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<ProductFormValues, unknown, ProductParsedValues>({
    resolver: zodResolver(productFormSchema),
    defaultValues: initialProduct
      ? {
          name: initialProduct.name,
          description: initialProduct.description,
          price: initialProduct.price,
          stock: initialProduct.stock,
          category: initialProduct.category,
          subCategory: initialProduct.subCategory,
          brand: initialProduct.brand,
          imagesText: initialProduct.images.join("\n"),
          variantsText: initialProduct.variants.join(", "),
          isActive: initialProduct.isActive,
        }
      : {
          name: "",
          description: "",
          price: 1999,
          stock: 10,
          category: "electronics",
          subCategory: "audio",
          brand: "",
          imagesText: "/images/products/airpods-max-silver-1.webp",
          variantsText: "Standard",
          isActive: true,
        },
  });

  function onSubmit(values: ProductParsedValues) {
    setFeedback(null);
    startTransition(async () => {
      const res = await submitAction(values);
      if (res.success) {
        setFeedback({ type: "success", text: res.message });
        router.push("/admin/products");
        router.refresh();
      } else {
        setFeedback({ type: "error", text: res.message });
        if (res.fieldErrors) {
          for (const [k, msgs] of Object.entries(res.fieldErrors)) {
            if (msgs?.[0]) {
              setError(k as keyof ProductFormValues, { message: msgs[0] });
            }
          }
        }
      }
    });
  }

  return (
    <div className="max-w-3xl space-y-6">
      <div className="flex items-center justify-between">
        <Link
          href="/admin/products"
          className="inline-flex items-center gap-2 text-xs font-semibold text-slate-600 hover:text-slate-900"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Products
        </Link>
      </div>

      <form
        onSubmit={handleSubmit(onSubmit)}
        noValidate
        className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 space-y-5"
      >
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            {mode === "create" ? "Add New Product" : "Edit Product"}
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Changes immediately revalidate the storefront catalog.
          </p>
        </div>

        <div className="grid sm:grid-cols-2 gap-4">
          <div className="sm:col-span-2">
            <label
              htmlFor="prod-name"
              className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1"
            >
              Product Name
            </label>
            <input
              id="prod-name"
              type="text"
              {...register("name")}
              aria-invalid={Boolean(errors.name)}
              aria-describedby={errors.name ? "err-prod-name" : undefined}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:border-indigo-600 focus:outline-none"
            />
            {errors.name && (
              <p id="err-prod-name" role="alert" className="mt-1 text-xs text-rose-600">
                {errors.name.message}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="prod-brand"
              className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1"
            >
              Brand
            </label>
            <input
              id="prod-brand"
              type="text"
              {...register("brand")}
              aria-invalid={Boolean(errors.brand)}
              aria-describedby={errors.brand ? "err-prod-brand" : undefined}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:border-indigo-600 focus:outline-none"
            />
            {errors.brand && (
              <p id="err-prod-brand" role="alert" className="mt-1 text-xs text-rose-600">
                {errors.brand.message}
              </p>
            )}
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label
                htmlFor="prod-price"
                className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1"
              >
                Price (₹)
              </label>
              <input
                id="prod-price"
                type="number"
                step="1"
                {...register("price")}
                aria-invalid={Boolean(errors.price)}
                aria-describedby={errors.price ? "err-prod-price" : undefined}
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:border-indigo-600 focus:outline-none"
              />
              {errors.price && (
                <p id="err-prod-price" role="alert" className="mt-1 text-xs text-rose-600">
                  {errors.price.message}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="prod-stock"
                className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1"
              >
                Stock
              </label>
              <input
                id="prod-stock"
                type="number"
                step="1"
                {...register("stock")}
                aria-invalid={Boolean(errors.stock)}
                aria-describedby={errors.stock ? "err-prod-stock" : undefined}
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:border-indigo-600 focus:outline-none"
              />
              {errors.stock && (
                <p id="err-prod-stock" role="alert" className="mt-1 text-xs text-rose-600">
                  {errors.stock.message}
                </p>
              )}
            </div>
          </div>

          <div>
            <label
              htmlFor="prod-category"
              className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1"
            >
              Category
            </label>
            <input
              id="prod-category"
              type="text"
              placeholder="e.g. electronics, fashion, home, accessories"
              {...register("category")}
              aria-invalid={Boolean(errors.category)}
              aria-describedby={errors.category ? "err-prod-cat" : undefined}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:border-indigo-600 focus:outline-none"
            />
            {errors.category && (
              <p id="err-prod-cat" role="alert" className="mt-1 text-xs text-rose-600">
                {errors.category.message}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="prod-subcategory"
              className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1"
            >
              Subcategory
            </label>
            <input
              id="prod-subcategory"
              type="text"
              placeholder="e.g. mobile, audio, watches"
              {...register("subCategory")}
              aria-invalid={Boolean(errors.subCategory)}
              aria-describedby={errors.subCategory ? "err-prod-sub" : undefined}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:border-indigo-600 focus:outline-none"
            />
            {errors.subCategory && (
              <p id="err-prod-sub" role="alert" className="mt-1 text-xs text-rose-600">
                {errors.subCategory.message}
              </p>
            )}
          </div>

          <div className="sm:col-span-2">
            <label
              htmlFor="prod-desc"
              className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1"
            >
              Description
            </label>
            <textarea
              id="prod-desc"
              rows={4}
              {...register("description")}
              aria-invalid={Boolean(errors.description)}
              aria-describedby={errors.description ? "err-prod-desc" : undefined}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:border-indigo-600 focus:outline-none"
            />
            {errors.description && (
              <p id="err-prod-desc" role="alert" className="mt-1 text-xs text-rose-600">
                {errors.description.message}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="prod-images"
              className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1"
            >
              Image URLs / Paths (comma or newline separated)
            </label>
            <textarea
              id="prod-images"
              rows={3}
              {...register("imagesText")}
              aria-invalid={Boolean(errors.imagesText)}
              aria-describedby={errors.imagesText ? "err-prod-images" : undefined}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-xs font-mono focus:border-indigo-600 focus:outline-none"
            />
            {errors.imagesText && (
              <p id="err-prod-images" role="alert" className="mt-1 text-xs text-rose-600">
                {errors.imagesText.message}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="prod-variants"
              className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1"
            >
              Variants (comma separated)
            </label>
            <textarea
              id="prod-variants"
              rows={3}
              {...register("variantsText")}
              aria-invalid={Boolean(errors.variantsText)}
              aria-describedby={errors.variantsText ? "err-prod-variants" : undefined}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:border-indigo-600 focus:outline-none"
            />
            {errors.variantsText && (
              <p id="err-prod-variants" role="alert" className="mt-1 text-xs text-rose-600">
                {errors.variantsText.message}
              </p>
            )}
          </div>

          <div className="sm:col-span-2 flex items-center gap-2.5 pt-1">
            <input
              id="prod-active"
              type="checkbox"
              {...register("isActive")}
              className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
            />
            <label
              htmlFor="prod-active"
              className="text-sm font-medium text-slate-700"
            >
              Active on storefront (uncheck to hide from customers)
            </label>
          </div>
        </div>

        {feedback && (
          <div
            role="alert"
            className={`rounded-xl px-4 py-2.5 text-xs font-medium ${
              feedback.type === "success"
                ? "bg-emerald-50 text-emerald-800 border border-emerald-200"
                : "bg-rose-50 text-rose-700 border border-rose-200"
            }`}
          >
            {feedback.text}
          </div>
        )}

        <div className="flex items-center gap-3 pt-2">
          <button
            type="submit"
            disabled={isPending}
            className="rounded-xl bg-indigo-600 px-6 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-50 transition-colors"
          >
            {isPending
              ? "Saving..."
              : mode === "create"
              ? "Create Product"
              : "Save Changes"}
          </button>
          <Link
            href="/admin/products"
            className="rounded-xl border border-slate-300 px-5 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
          >
            Cancel
          </Link>
        </div>
      </form>
    </div>
  );
}
