import { Skeleton } from "@/components/ui/skeleton";
import { Card, CardContent } from "@/components/ui/card";

// Shown while (dashboard)/layout.tsx loads the user. Once the sidebar is there,
// each page shows its own loading.tsx next to it.
export default function AccountLoading() {
  return (
    <div className="container max-w-7xl py-8 md:py-12" aria-busy="true">
      <div className="grid items-start grid-cols-1 md:grid-cols-4 gap-4 lg:gap-8">
        <Card className="shadow-sm py-6">
          <CardContent className="flex flex-col items-center gap-4 px-6">
            <Skeleton className="size-16 rounded-full" />
            <Skeleton className="h-6 w-32" />

            <div className="w-full space-y-3 py-4">
              {Array.from({ length: 5 }).map((_, index) => (
                <Skeleton key={index} className="h-9 w-full" />
              ))}
            </div>
          </CardContent>
        </Card>

        <div className="space-y-6 md:col-span-3">
          <Skeleton className="h-9 w-48" />
          <Skeleton className="h-28 w-full rounded-xl" />
          <Skeleton className="h-28 w-full rounded-xl" />
          <Skeleton className="h-28 w-full rounded-xl" />
        </div>
      </div>
    </div>
  );
}
