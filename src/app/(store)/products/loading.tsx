export default function ProductsLoading() {
  return (
    <div className="space-y-6">
      <div className="h-14 w-64 rounded-xl bg-[#EFE7DA] animate-pulse" />
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
        {Array.from({ length: 6 }).map((_, idx) => (
          <div
            key={idx}
            className="h-80 rounded-2xl border border-[#E6DFD3] bg-white p-4 space-y-4 animate-pulse"
          >
            <div className="h-44 rounded-xl bg-[#F2ECE1]" />
            <div className="h-4 w-24 rounded bg-[#F2ECE1]" />
            <div className="h-5 w-4/5 rounded bg-[#EFE7DA]" />
            <div className="h-4 w-1/3 rounded bg-[#F2ECE1]" />
          </div>
        ))}
      </div>
    </div>
  );
}
