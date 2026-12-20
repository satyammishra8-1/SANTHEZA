export function SkeletonCard() {
  return (
    <div className="flex animate-pulse flex-col overflow-hidden rounded-lg border border-[#e4e1d9] bg-white">
      <div className="aspect-[4/3] w-full bg-[#efede7]" />
      <div className="space-y-3 p-4">
        <div className="h-3 w-28 rounded bg-[#efede7]" />
        <div className="h-4 w-4/5 rounded bg-[#efede7]" />
        <div className="h-4 w-24 rounded bg-[#efede7]" />
      </div>
    </div>
  );
}
