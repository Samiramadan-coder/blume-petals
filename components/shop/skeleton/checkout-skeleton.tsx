import { Skeleton } from "@/components/ui/skeleton";

export default function CheckoutSkeleton() {
  return (
    <main aria-busy="true">
      <div className="container max-w-7xl py-14 min-h-[50vh]">
        <Skeleton className="mb-6 h-9 w-64" />

        <div className="grid grid-cols-1 md:grid-cols-[1.2fr_0.8fr] gap-10">
          <div className="space-y-6">
            <div className="flex items-center gap-4">
              <Skeleton className="h-32 flex-1 rounded-xl" />
              <Skeleton className="h-32 flex-1 rounded-xl" />
            </div>
            <Skeleton className="h-24 w-full rounded-xl" />
            <Skeleton className="h-24 w-full rounded-xl" />
            <Skeleton className="h-40 w-full rounded-xl" />
          </div>

          <Skeleton className="h-96 w-full rounded-xl" />
        </div>
      </div>
    </main>
  );
}
