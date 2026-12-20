import { Skeleton } from "@/components/ui/skeleton";

export default function AboutLoading() {
  return (
    <main aria-busy="true">
      <div className="flex min-h-[80svh] items-center justify-center bg-muted">
        <div className="container flex flex-col items-center py-20">
          <Skeleton className="mb-3 h-12 w-full max-w-156 md:h-16" />
          <Skeleton className="mb-6 h-12 w-2/3 max-w-96 md:h-16" />
          <Skeleton className="mb-3 h-5 w-full max-w-156" />
          <Skeleton className="h-5 w-3/4 max-w-120" />
        </div>
      </div>
    </main>
  );
}
