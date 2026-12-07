"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { checkReviewEligibilityAction } from "@/actions/review.actions";
import { ReviewFormClient } from "./ReviewFormClient";
import type { ReviewDTO } from "@/types";

export function ReviewComposerGate({ productId }: { productId: string }) {
  const [state, setState] = useState<{
    loaded: boolean;
    loggedIn: boolean;
    canReview: boolean;
    existingReview: ReviewDTO | null;
  }>({
    loaded: false,
    loggedIn: false,
    canReview: false,
    existingReview: null,
  });

  useEffect(() => {
    let active = true;
    checkReviewEligibilityAction(productId)
      .then((res) => {
        if (!active) return;
        setState({
          loaded: true,
          loggedIn: res.loggedIn,
          canReview: res.canReview,
          existingReview: res.existingReview,
        });
      })
      .catch(() => {
        if (!active) return;
        setState({
          loaded: true,
          loggedIn: false,
          canReview: false,
          existingReview: null,
        });
      });
    return () => {
      active = false;
    };
  }, [productId]);

  if (!state.loaded) {
    return (
      <div className="h-20 rounded-2xl border border-[#E6DFD3] bg-[#F2ECE1]/40 animate-pulse" />
    );
  }

  if (!state.loggedIn) {
    return (
      <div className="rounded-2xl border border-[#E6DFD3] bg-[#F2ECE1]/60 p-4 text-sm text-zinc-700">
        <Link
          href={`/login?callbackUrl=/products/${productId}`}
          className="font-semibold text-[#B85D3B] underline"
        >
          Sign in
        </Link>{" "}
        after receiving this item to share a verified buyer review.
      </div>
    );
  }

  if (!state.canReview) {
    return (
      <div className="rounded-2xl border border-[#E6DFD3] bg-[#F2ECE1]/60 p-4 text-sm text-zinc-600">
        Reviews are unlocked once your order containing this product is marked{" "}
        <span className="font-semibold text-zinc-900">Delivered</span>.
      </div>
    );
  }

  return (
    <ReviewFormClient
      productId={productId}
      existingReview={state.existingReview}
    />
  );
}
