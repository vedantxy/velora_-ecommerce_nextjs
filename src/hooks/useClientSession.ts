"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import type { UserRole } from "@/types";

export interface ClientSessionUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
}

async function readSession(): Promise<ClientSessionUser | null> {
  try {
    const res = await fetch("/api/auth/session", { cache: "no-store" });
    if (!res.ok) return null;
    const data = await res.json();
    if (data?.user?.id) {
      return {
        id: data.user.id,
        name: data.user.name || "Customer",
        email: data.user.email || "",
        role: data.user.role || "USER",
      };
    }
    return null;
  } catch {
    return null;
  }
}

export function useClientSession(): {
  user: ClientSessionUser | null;
  loading: boolean;
} {
  const pathname = usePathname();
  const [user, setUser] = useState<ClientSessionUser | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    readSession().then((u) => {
      if (!active) return;
      setUser(u);
      setLoading(false);
    });
    return () => {
      active = false;
    };
  }, [pathname]);

  useEffect(() => {
    const onAuthChange = () => {
      readSession().then((u) => {
        setUser(u);
        setLoading(false);
      });
    };
    window.addEventListener("velora-auth-changed", onAuthChange);
    return () => window.removeEventListener("velora-auth-changed", onAuthChange);
  }, []);

  return { user, loading };
}
