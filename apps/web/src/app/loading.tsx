export default function Loading() {
  return (
    <div className="container-page py-12">
      <div className="space-y-8">
        <div className="space-y-3">
          <div className="shimmer h-3 w-28 rounded-full" />
          <div className="shimmer h-10 w-64 rounded-input" />
        </div>
        <div className="grid grid-cols-2 gap-4 md:grid-cols-4 md:gap-6">
          {[...Array(8)].map((_, i) => (
            <div key={i} className="space-y-3">
              <div className="shimmer aspect-[3/4] rounded-card border border-line" />
              <div className="shimmer h-4 w-3/4 rounded-full" />
              <div className="shimmer h-4 w-1/2 rounded-full" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
