import { formatDateTime } from "@/lib/format";
import { STATUS_DISPLAY } from "@/lib/order-status";
import type { OrderStatusHistoryDTO } from "@/types";

export function OrderStatusTimeline({
  history,
}: {
  history: OrderStatusHistoryDTO[];
}) {
  return (
    <ol className="relative border-l border-[#DFD5C5] ml-3 space-y-6">
      {history.map((entry, idx) => {
        const meta = STATUS_DISPLAY[entry.status];
        const isLatest = idx === history.length - 1;
        return (
          <li key={`${entry.status}-${idx}`} className="ml-6">
            <span
              className={`absolute -left-2 flex h-4 w-4 items-center justify-center rounded-full ring-4 ring-white ${
                isLatest ? "bg-[#B85D3B]" : "bg-zinc-400"
              }`}
            />
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-sm font-semibold text-zinc-900">
                {meta?.label ?? entry.status}
              </span>
              <span className="text-[11px] rounded-full bg-[#F2ECE1] px-2 py-0.5 font-medium text-zinc-600">
                by {entry.changedByName || entry.role} ({entry.role})
              </span>
            </div>
            <p className="text-xs text-zinc-500 mt-0.5">
              {formatDateTime(entry.changedAt)}
            </p>
            {entry.note && (
              <p className="mt-1 text-sm text-zinc-700 bg-[#FAF7F2] rounded-lg px-3 py-1.5 border border-[#EDE6D8]">
                {entry.note}
              </p>
            )}
          </li>
        );
      })}
    </ol>
  );
}
