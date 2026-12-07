export default function ProductDetailLoading() {
  return (
    <div className="space-y-10 animate-pulse">
      <div className="h-5 w-40 rounded bg-[#EFE7DA]" />
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
        <div className="aspect-[5/4] rounded-3xl bg-[#EFE7DA]" />
        <div className="space-y-5">
          <div className="h-4 w-24 rounded bg-[#EFE7DA]" />
          <div className="h-10 w-3/4 rounded bg-[#EFE7DA]" />
          <div className="h-8 w-40 rounded bg-[#F2ECE1]" />
          <div className="h-28 w-full rounded bg-[#F2ECE1]" />
          <div className="h-12 w-full rounded-full bg-[#EFE7DA]" />
        </div>
      </div>
    </div>
  );
}
