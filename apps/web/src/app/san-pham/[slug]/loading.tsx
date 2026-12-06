import { Skeleton } from "@/components/ui/skeleton";

export default function ProductDetailLoading() {
  return (
    <div
      className="container-page py-8"
      role="status"
      aria-label="Đang tải chi tiết sản phẩm"
    >
      <div className="space-y-8">
        <nav className="flex items-center gap-2" aria-hidden="true">
          <Skeleton className="h-4 w-20" />
          <Skeleton className="h-4 w-4" />
          <Skeleton className="h-4 w-24" />
          <Skeleton className="h-4 w-4" />
          <Skeleton className="h-4 w-40" />
        </nav>

        <div className="grid grid-cols-1 gap-10 lg:grid-cols-[1.08fr_0.92fr] lg:gap-12">
          <div aria-hidden="true">
            <Skeleton className="aspect-[3/4] rounded-[2px]" />
            <div className="mt-3 grid grid-cols-4 gap-3">
              {Array.from({ length: 4 }).map((_, index) => (
                <Skeleton key={index} className="aspect-[4/5] rounded-[2px]" />
              ))}
            </div>
          </div>

          <div className="space-y-6" aria-hidden="true">
            <div className="space-y-3">
              <Skeleton className="h-4 w-36" />
              <Skeleton className="h-12 w-4/5" />
              <Skeleton className="h-8 w-44" />
            </div>

            <div className="h-px bg-line" />

            <div className="space-y-3">
              <Skeleton className="h-4 w-32" />
              <div className="flex gap-3">
                {Array.from({ length: 4 }).map((_, index) => (
                  <Skeleton key={index} className="h-11 w-11 rounded-full" />
                ))}
              </div>
            </div>

            <div className="space-y-3">
              <Skeleton className="h-4 w-28" />
              <div className="flex flex-wrap gap-2">
                {Array.from({ length: 5 }).map((_, index) => (
                  <Skeleton key={index} className="h-11 w-14 rounded-[2px]" />
                ))}
              </div>
            </div>

            <div className="flex gap-3">
              <Skeleton className="h-12 w-32 rounded-[2px]" />
              <Skeleton className="h-12 flex-1 rounded-[2px]" />
            </div>
            <Skeleton className="h-12 w-full rounded-[2px]" />
          </div>
        </div>
      </div>
      <span className="sr-only">Đang tải chi tiết sản phẩm</span>
    </div>
  );
}
