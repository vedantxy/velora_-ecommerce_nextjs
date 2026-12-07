"use client";

import { useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { useCartStore } from "@/lib/stores/cart.store";
import { useWishlistStore } from "@/lib/stores/wishlist.store";
import { useClientSession } from "@/hooks/useClientSession";
import {
  syncCartAfterLoginAction,
  syncWishlistAfterLoginAction,
} from "@/actions/cart.actions";

export function CartSyncManager() {
  const router = useRouter();
  const { user, loading } = useClientSession();
  const userId = user?.id ?? null;

  const hasHydrated = useCartStore((s) => s.hasHydrated);
  const items = useCartStore((s) => s.items);
  const syncedUserId = useCartStore((s) => s.syncedUserId);
  const setItems = useCartStore((s) => s.setItems);
  const setSyncedUserId = useCartStore((s) => s.setSyncedUserId);
  const setIsSyncing = useCartStore((s) => s.setIsSyncing);
  const resetLocalCartOnLogout = useCartStore((s) => s.resetLocalCartOnLogout);

  const wishlistHydrated = useWishlistStore((s) => s.hasHydrated);
  const wishlistIds = useWishlistStore((s) => s.productIds);
  const setWishlistIds = useWishlistStore((s) => s.setProductIds);

  const prevUserIdRef = useRef<string | null>(null);
  const syncingRef = useRef(false);

  useEffect(() => {
    if (!hasHydrated || loading) return;

    if (!userId) {
      if (prevUserIdRef.current !== null || syncedUserId !== null) {
        resetLocalCartOnLogout();
      }
      prevUserIdRef.current = null;
      return;
    }

    if (syncedUserId === userId || syncingRef.current) {
      prevUserIdRef.current = userId;
      return;
    }

    syncingRef.current = true;
    setIsSyncing(true);

    (async () => {
      try {
        const localPayload = items.map((i) => ({
          productId: i.productId,
          variant: i.variant,
          quantity: i.quantity,
        }));

        const res = await syncCartAfterLoginAction(localPayload);
        if (res.success && res.data) {
          setItems(res.data.items);
          setSyncedUserId(res.data.userId);
          prevUserIdRef.current = res.data.userId;
          if (localPayload.length > 0) {
            router.refresh();
          }
        }

        if (wishlistHydrated) {
          const wishRes = await syncWishlistAfterLoginAction(wishlistIds);
          if (wishRes.success && wishRes.data) {
            setWishlistIds(wishRes.data);
          }
        }
      } finally {
        syncingRef.current = false;
        setIsSyncing(false);
      }
    })();
  }, [
    userId,
    loading,
    hasHydrated,
    syncedUserId,
    items,
    wishlistHydrated,
    wishlistIds,
    setItems,
    setSyncedUserId,
    setIsSyncing,
    resetLocalCartOnLogout,
    setWishlistIds,
    router,
  ]);

  return null;
}
