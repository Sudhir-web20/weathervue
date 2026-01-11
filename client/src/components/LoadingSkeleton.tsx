import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

export function LoadingSkeleton() {
  return (
    <div className="space-y-5 animate-fade-in">
      <Card className="backdrop-blur-2xl bg-white/10 dark:bg-white/5 border-white/15 rounded-3xl shadow-2xl p-8 md:p-10">
        <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-6">
          <div className="flex-1 space-y-4">
            <Skeleton className="h-10 w-48 bg-white/10" />
            <Skeleton className="h-4 w-32 bg-white/10" />
            <Skeleton className="h-32 w-48 bg-white/10" />
            <Skeleton className="h-8 w-40 bg-white/10" />
          </div>
          <div className="flex flex-col items-center gap-4">
            <Skeleton className="h-28 w-28 rounded-2xl bg-white/10" />
            <Skeleton className="h-12 w-20 bg-white/10" />
          </div>
        </div>
      </Card>
      
      <div className="grid grid-cols-2 gap-3">
        {[1, 2, 3, 4].map((i) => (
          <Card key={i} className="backdrop-blur-2xl bg-white/10 border-white/15 rounded-2xl shadow-xl p-5">
            <div className="flex items-center gap-4">
              <Skeleton className="h-12 w-12 rounded-xl bg-white/10" />
              <div className="flex-1 space-y-2">
                <Skeleton className="h-3 w-16 bg-white/10" />
                <Skeleton className="h-6 w-20 bg-white/10" />
              </div>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
