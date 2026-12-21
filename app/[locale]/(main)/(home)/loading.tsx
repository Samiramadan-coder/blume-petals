import { Skeleton } from "@/components/ui/skeleton";

// Same height as the hero, so the footer stays below the fold.
export default function HomeLoading() {
  return (
    <main
      className="flex min-h-svh items-end bg-[#f5f2ed]"
      aria-busy="true"
    >
      <div className="container max-w-7xl pb-16 pt-28 md:pb-20">
        <Skeleton className="mb-5 h-4 w-40" />
        <Skeleton className="mb-3 h-12 w-full max-w-xl md:h-16" />
        <Skeleton className="mb-5 h-12 w-2/3 max-w-md md:h-16" />
        <Skeleton className="mb-3 h-5 w-full max-w-105" />
        <Skeleton className="mb-8 h-5 w-3/4 max-w-80" />
        <Skeleton className="mb-8 h-12 w-48 rounded-full" />
        <Skeleton className="h-4 w-56" />
      </div>
    </main>
  );
}
