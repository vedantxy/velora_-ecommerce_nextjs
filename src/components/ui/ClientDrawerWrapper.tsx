"use client";

import { useState, type ReactNode } from "react";
import { SlidersHorizontal, X } from "lucide-react";

interface ClientDrawerWrapperProps {
  title: string;
  children: ReactNode;
}

/**
 * Client Component wrapping server-rendered filter content through `children`.
 */
export function ClientDrawerWrapper({
  title,
  children,
}: ClientDrawerWrapperProps) {
  const [open, setOpen] = useState(false);

  return (
    <div>
      <div className="lg:hidden mb-4">
        <button
          type="button"
          onClick={() => setOpen((prev) => !prev)}
          className="inline-flex items-center gap-2 rounded-full border border-[#D8CFC0] bg-white px-4 py-2 text-sm font-medium text-zinc-900 shadow-xs hover:bg-[#F2ECE1] transition-colors"
        >
          {open ? <X className="h-4 w-4" /> : <SlidersHorizontal className="h-4 w-4" />}
          {open ? `Close ${title}` : `Show ${title}`}
        </button>
      </div>
      <div className={`${open ? "block" : "hidden"} lg:block`}>{children}</div>
    </div>
  );
}
