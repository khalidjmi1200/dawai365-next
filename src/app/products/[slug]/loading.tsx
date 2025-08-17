import { Skeleton } from "@/components/ui/skeleton";

export default function Loading() {
  return (
    <section className="container mx-auto px-4 sm:px-6 py-6">
      <div className="grid gap-6 lg:gap-8 md:grid-cols-2">
        <div className="rounded-2xl border bg-white p-4 shadow-sm">
          <Skeleton className="h-[46vh] min-h-[280px] sm:h-[52vh] lg:h-[560px] w-full" />
        </div>

        <div className="rounded-2xl border bg-white p-4 shadow-sm space-y-4">
          <Skeleton className="h-7 w-3/4" />
          <Skeleton className="h-4 w-2/3" />
          <div className="flex gap-2">
            <Skeleton className="h-6 w-20" />
            <Skeleton className="h-6 w-24" />
            <Skeleton className="h-6 w-16" />
          </div>
          <Skeleton className="h-10 w-full" />
          <Skeleton className="h-24 w-full" />
        </div>
      </div>

      <div className="mt-6 rounded-2xl border bg-white p-5 shadow-sm space-y-3">
        <Skeleton className="h-5 w-40" />
        <div className="grid sm:grid-cols-2 gap-3">
          <Skeleton className="h-24 w-full" />
          <Skeleton className="h-24 w-full" />
        </div>
      </div>
    </section>
  );
}
