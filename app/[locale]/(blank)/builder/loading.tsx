import { Skeleton } from "@/components/ui/skeleton";
import BuilderHeader from "@/components/builder/builder-header";

export default function BuilderLoading() {
  return (
    <div className="pb-12" aria-busy="true">
      <BuilderHeader />

      <div className="container max-w-3xl">
        <div className="bg-muted/30 p-4">
          <div className="flex items-center justify-between">
            <Skeleton className="h-5 w-24" />
            <Skeleton className="h-6 w-32 rounded-full" />
          </div>
          <Skeleton className="mx-auto mt-8 h-3 w-40 rounded-full" />
          <Skeleton className="mx-auto mt-4 h-4 w-64 max-w-full" />
        </div>

        <div className="grid grid-cols-1 gap-6 py-8 sm:grid-cols-2">
          {Array.from({ length: 4 }).map((_, index) => (
            <Skeleton key={index} className="h-64 w-full rounded-xl" />
          ))}
        </div>

        <Skeleton className="h-12 w-full rounded-full" />
      </div>
    </div>
  );
}
