import { Skeleton } from "@/components/ui/skeleton";

export default function OccasionsLoading() {
  return (
    <main className="bg-border" aria-busy="true">
      <div className="container max-w-7xl py-20">
        <Skeleton className="mb-4 h-4 w-32" />
        <Skeleton className="mb-10 h-10 w-80 max-w-full" />

        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {Array.from({ length: 6 }).map((_, index) => (
            <Skeleton key={index} className="h-110 w-full rounded-[28px]" />
          ))}
        </div>
      </div>
    </main>
  );
}
