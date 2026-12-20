import { Skeleton } from "@/components/ui/skeleton";

// Mirrors <LegalContent>, used by the privacy policy and terms pages.
export default function LegalSkeleton({ title }: { title: string }) {
  return (
    <main
      className="container max-w-7xl py-20 min-h-[50vh]"
      aria-busy="true"
    >
      <div className="max-w-3xl">
        <h1 className="text-3xl font-bold ltr:font-heading">{title}</h1>

        <div className="mt-6 space-y-8">
          {Array.from({ length: 4 }).map((_, index) => (
            <div key={index} className="space-y-3">
              <Skeleton className="h-5 w-48" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-2/3" />
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}
