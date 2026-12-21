import { Skeleton } from "@/components/ui/skeleton";

export default function CartSkeleton() {
  return (
    <main aria-busy="true">
      <div className="container max-w-7xl py-20 min-h-[50vh]">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mt-6">
          <div className="md:col-span-2 space-y-6">
            <Skeleton className="h-8 w-56" />

            {Array.from({ length: 3 }).map((_, index) => (
              <Skeleton key={index} className="h-32 w-full rounded-xl" />
            ))}
          </div>

          <div className="w-full max-w-md space-y-6">
            <Skeleton className="h-12 w-full rounded-full" />
            <Skeleton className="h-44 w-full rounded-xl" />
            <Skeleton className="h-16 w-full rounded-full" />
          </div>
        </div>
      </div>
    </main>
  );
}
