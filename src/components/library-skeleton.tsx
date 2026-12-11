import { Skeleton } from "@/components/ui/skeleton"

export function LibrarySkeleton() {
    return (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="glass p-6 rounded-3xl space-y-5 border border-border/10">
                    <div className="flex justify-between items-start">
                        <Skeleton className="h-5 w-24 rounded-full opacity-50" />
                        <Skeleton className="h-10 w-10 rounded-xl opacity-30" />
                    </div>
                    <div className="space-y-3">
                        <Skeleton className="h-7 w-full" />
                        <Skeleton className="h-7 w-3/4" />
                    </div>
                    <div className="space-y-2">
                        <Skeleton className="h-4 w-1/3 opacity-40" />
                        <Skeleton className="h-3 w-full rounded-full opacity-20" />
                    </div>
                    <div className="flex justify-between pt-6 border-t border-border/5 pt-5">
                        <Skeleton className="h-3 w-16 opacity-30" />
                        <Skeleton className="h-3 w-24 opacity-30" />
                    </div>
                </div>
            ))}
        </div>
    )
}
