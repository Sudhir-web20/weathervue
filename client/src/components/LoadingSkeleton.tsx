import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

export function LoadingSkeleton() {
  return (
    <div className="space-y-8 animate-fade-in">
      <Card className="backdrop-blur-lg bg-white/20 dark:bg-slate-900/30 border-white/30 dark:border-slate-700/30 rounded-3xl shadow-2xl p-8 md:p-12">
        <div className="flex flex-col items-center text-center space-y-6">
          <Skeleton className="h-10 w-48 bg-white/30 dark:bg-slate-800/50" />
          <Skeleton className="h-6 w-32 bg-white/30 dark:bg-slate-800/50" />
          <Skeleton className="h-16 w-16 rounded-full bg-white/30 dark:bg-slate-800/50" />
          <Skeleton className="h-24 w-40 bg-white/30 dark:bg-slate-800/50" />
          <Skeleton className="h-8 w-56 bg-white/30 dark:bg-slate-800/50" />
          <Skeleton className="h-6 w-36 bg-white/30 dark:bg-slate-800/50" />
        </div>
      </Card>
      
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
        {[1, 2, 3, 4].map((i) => (
          <Card key={i} className="backdrop-blur-lg bg-white/20 dark:bg-slate-900/30 border-white/30 dark:border-slate-700/30 rounded-2xl shadow-lg p-6">
            <div className="flex flex-col items-center space-y-3">
              <Skeleton className="h-8 w-8 rounded-full bg-white/30 dark:bg-slate-800/50" />
              <Skeleton className="h-8 w-16 bg-white/30 dark:bg-slate-800/50" />
              <Skeleton className="h-4 w-20 bg-white/30 dark:bg-slate-800/50" />
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
