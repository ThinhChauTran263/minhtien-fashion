import { Skeleton } from "@/components/ui/skeleton";

export default function ProductsLoading() {
  return (
    <div
      className="container-page py-8"
      role="status"
      aria-label="Đang tải danh sách sản phẩm"
    >
      <div className="space-y-6">
        <Skeleton className="h-36 w-full rounded-[2px]" />

        <div className="flex items-center justify-between border-b border-line pb-4">
          <Skeleton className="h-11 w-32 rounded-[2px]" />
          <Skeleton className="h-11 w-44 rounded-[2px]" />
        </div>

        <div className="flex gap-8">
          <aside className="hidden w-64 shrink-0 space-y-6 md:block" aria-hidden="true">
            <Skeleton className="h-80 w-full rounded-[2px]" />
          </aside>

          <div className="grid flex-1 grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
            {Array.from({ length: 8 }).map((_, index) => (
              <div
                key={index}
                className="space-y-3 rounded-[2px] border border-line bg-surface p-2"
                aria-hidden="true"
              >
                <Skeleton className="aspect-[3/4] rounded-[2px]" />
                <Skeleton className="h-4 w-3/4" />
                <Skeleton className="h-4 w-1/2" />
              </div>
            ))}
          </div>
        </div>
      </div>
      <span className="sr-only">Đang tải danh sách sản phẩm</span>
    </div>
  );
}
