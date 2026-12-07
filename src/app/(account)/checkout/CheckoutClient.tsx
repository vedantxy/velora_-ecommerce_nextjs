"use client";

import { useState, useTransition } from "react";
import Image from "next/image";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Banknote, ShieldCheck } from "lucide-react";
import {
  shippingAddressSchema,
  type ShippingAddressInput,
} from "@/lib/validations/checkout";
import { placeOrderAction } from "@/actions/order.actions";
import { useCartStore } from "@/lib/stores/cart.store";
import { formatCurrency } from "@/lib/format";
import type { CartItemDTO } from "@/types";

interface CheckoutClientProps {
  defaultFullName: string;
  items: CartItemDTO[];
  subtotal: number;
  shippingFee: number;
  total: number;
}

export function CheckoutClient({
  defaultFullName,
  items,
  subtotal,
  shippingFee,
  total,
}: CheckoutClientProps) {
  const [isPending, startTransition] = useTransition();
  const [serverError, setServerError] = useState<string | null>(null);
  const setItems = useCartStore((s) => s.setItems);

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<ShippingAddressInput>({
    resolver: zodResolver(shippingAddressSchema),
    defaultValues: {
      fullName: defaultFullName,
      phone: "",
      addressLine: "",
      city: "",
      state: "",
      pincode: "",
    },
  });

  function onSubmit(values: ShippingAddressInput) {
    setServerError(null);
    startTransition(async () => {
      const res = await placeOrderAction(values);
      // Note: On success, placeOrderAction redirects to /orders/[id]/success
      if (res && !res.success) {
        setServerError(res.message);
        if (res.fieldErrors) {
          for (const [key, messages] of Object.entries(res.fieldErrors)) {
            if (messages?.[0]) {
              setError(key as keyof ShippingAddressInput, {
                message: messages[0],
              });
            }
          }
        }
      } else {
        setItems([]);
      }
    });
  }

  return (
    <div className="space-y-8">
      <div className="border-b border-[#E6DFD3] pb-4">
        <p className="text-xs font-semibold uppercase tracking-widest text-[#B85D3B]">
          Cash on Delivery Checkout
        </p>
        <h1 className="font-editorial text-3xl font-semibold text-zinc-900 mt-1">
          Delivery &amp; Confirmation
        </h1>
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-[1fr_360px] items-start">
        <form
          onSubmit={handleSubmit(onSubmit)}
          noValidate
          className="rounded-3xl border border-[#E6DFD3] bg-white p-6 sm:p-8 space-y-6"
        >
          <h2 className="font-editorial text-2xl font-semibold text-zinc-900">
            Shipping Address
          </h2>

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="checkout-fullName"
                className="block text-xs font-semibold uppercase tracking-wider text-zinc-600 mb-1.5"
              >
                Full Name
              </label>
              <input
                id="checkout-fullName"
                type="text"
                {...register("fullName")}
                aria-invalid={Boolean(errors.fullName)}
                aria-describedby={errors.fullName ? "err-fullName" : undefined}
                className="w-full rounded-xl border border-[#DFD5C5] bg-[#FAF7F2] px-3.5 py-2.5 text-sm focus:border-[#B85D3B] focus:bg-white focus:outline-none"
              />
              {errors.fullName && (
                <p id="err-fullName" role="alert" className="mt-1 text-xs text-rose-600">
                  {errors.fullName.message}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="checkout-phone"
                className="block text-xs font-semibold uppercase tracking-wider text-zinc-600 mb-1.5"
              >
                Phone Number
              </label>
              <input
                id="checkout-phone"
                type="tel"
                {...register("phone")}
                placeholder="9876543210"
                aria-invalid={Boolean(errors.phone)}
                aria-describedby={errors.phone ? "err-phone" : undefined}
                className="w-full rounded-xl border border-[#DFD5C5] bg-[#FAF7F2] px-3.5 py-2.5 text-sm focus:border-[#B85D3B] focus:bg-white focus:outline-none"
              />
              {errors.phone && (
                <p id="err-phone" role="alert" className="mt-1 text-xs text-rose-600">
                  {errors.phone.message}
                </p>
              )}
            </div>
          </div>

          <div>
            <label
              htmlFor="checkout-address"
              className="block text-xs font-semibold uppercase tracking-wider text-zinc-600 mb-1.5"
            >
              Address Line
            </label>
            <input
              id="checkout-address"
              type="text"
              {...register("addressLine")}
              placeholder="House / Flat No., Street, Landmark"
              aria-invalid={Boolean(errors.addressLine)}
              aria-describedby={errors.addressLine ? "err-address" : undefined}
              className="w-full rounded-xl border border-[#DFD5C5] bg-[#FAF7F2] px-3.5 py-2.5 text-sm focus:border-[#B85D3B] focus:bg-white focus:outline-none"
            />
            {errors.addressLine && (
              <p id="err-address" role="alert" className="mt-1 text-xs text-rose-600">
                {errors.addressLine.message}
              </p>
            )}
          </div>

          <div className="grid sm:grid-cols-3 gap-4">
            <div>
              <label
                htmlFor="checkout-city"
                className="block text-xs font-semibold uppercase tracking-wider text-zinc-600 mb-1.5"
              >
                City
              </label>
              <input
                id="checkout-city"
                type="text"
                {...register("city")}
                aria-invalid={Boolean(errors.city)}
                aria-describedby={errors.city ? "err-city" : undefined}
                className="w-full rounded-xl border border-[#DFD5C5] bg-[#FAF7F2] px-3.5 py-2.5 text-sm focus:border-[#B85D3B] focus:bg-white focus:outline-none"
              />
              {errors.city && (
                <p id="err-city" role="alert" className="mt-1 text-xs text-rose-600">
                  {errors.city.message}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="checkout-state"
                className="block text-xs font-semibold uppercase tracking-wider text-zinc-600 mb-1.5"
              >
                State
              </label>
              <input
                id="checkout-state"
                type="text"
                {...register("state")}
                aria-invalid={Boolean(errors.state)}
                aria-describedby={errors.state ? "err-state" : undefined}
                className="w-full rounded-xl border border-[#DFD5C5] bg-[#FAF7F2] px-3.5 py-2.5 text-sm focus:border-[#B85D3B] focus:bg-white focus:outline-none"
              />
              {errors.state && (
                <p id="err-state" role="alert" className="mt-1 text-xs text-rose-600">
                  {errors.state.message}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="checkout-pincode"
                className="block text-xs font-semibold uppercase tracking-wider text-zinc-600 mb-1.5"
              >
                Pincode
              </label>
              <input
                id="checkout-pincode"
                type="text"
                {...register("pincode")}
                placeholder="400050"
                aria-invalid={Boolean(errors.pincode)}
                aria-describedby={errors.pincode ? "err-pincode" : undefined}
                className="w-full rounded-xl border border-[#DFD5C5] bg-[#FAF7F2] px-3.5 py-2.5 text-sm focus:border-[#B85D3B] focus:bg-white focus:outline-none"
              />
              {errors.pincode && (
                <p id="err-pincode" role="alert" className="mt-1 text-xs text-rose-600">
                  {errors.pincode.message}
                </p>
              )}
            </div>
          </div>

          {/* Payment Method (COD Only) */}
          <div className="rounded-2xl border border-[#1E4D3B]/30 bg-[#1E4D3B]/5 p-4 flex items-center gap-3.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#1E4D3B] text-white shrink-0">
              <Banknote className="h-5 w-5" />
            </div>
            <div>
              <p className="text-sm font-semibold text-zinc-900">
                Cash on Delivery (COD)
              </p>
              <p className="text-xs text-zinc-600">
                Pay in cash when your parcel arrives at your doorstep.
              </p>
            </div>
          </div>

          {serverError && (
            <div
              role="alert"
              className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-700"
            >
              {serverError}
            </div>
          )}

          <button
            type="submit"
            disabled={isPending}
            className="w-full rounded-full bg-[#18181B] py-3.5 text-sm font-semibold text-white hover:bg-[#B85D3B] disabled:opacity-50 transition-colors"
          >
            {isPending ? "Placing Your Order..." : `Place Order · ${formatCurrency(total)}`}
          </button>
        </form>

        {/* Order Summary Sidebar */}
        <aside className="rounded-3xl border border-[#E6DFD3] bg-white p-6 space-y-5">
          <h2 className="font-editorial text-2xl font-semibold text-zinc-900 border-b border-[#F2ECE1] pb-3">
            Order Summary
          </h2>

          <div className="space-y-3 max-h-72 overflow-y-auto pr-1">
            {items.map((item) => (
              <div
                key={`${item.productId}::${item.variant}`}
                className="flex items-center gap-3 text-sm"
              >
                <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-lg border border-[#E6DFD3] bg-[#F2ECE1]">
                  <Image
                    src={item.image}
                    alt={item.name}
                    fill
                    className="object-cover"
                  />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-zinc-900 truncate">
                    {item.name}
                  </p>
                  <p className="text-xs text-zinc-500">
                    {item.variant} &times; {item.quantity}
                  </p>
                </div>
                <span className="font-mono text-xs font-semibold text-zinc-900">
                  {formatCurrency(item.price * item.quantity)}
                </span>
              </div>
            ))}
          </div>

          <div className="border-t border-[#E6DFD3] pt-4 space-y-2 text-sm">
            <div className="flex justify-between text-zinc-600">
              <span>Subtotal</span>
              <span className="font-mono">{formatCurrency(subtotal)}</span>
            </div>
            <div className="flex justify-between text-zinc-600">
              <span>Shipping</span>
              <span className="font-mono">
                {shippingFee === 0 ? "Free" : formatCurrency(shippingFee)}
              </span>
            </div>
            <div className="border-t border-[#F2ECE1] pt-3 flex justify-between text-base font-bold text-zinc-900">
              <span>Total Payable (COD)</span>
              <span className="font-mono">{formatCurrency(total)}</span>
            </div>
          </div>

          <p className="flex items-center gap-1.5 text-[11px] text-zinc-500">
            <ShieldCheck className="h-3.5 w-3.5 text-[#1E4D3B]" />
            Prices &amp; stock are verified on the server at order creation.
          </p>
        </aside>
      </div>
    </div>
  );
}
