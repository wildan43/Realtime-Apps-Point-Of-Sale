import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

export default function LoadingCardMenu() {
  return (
    <div className="grid grid-cols-2 w-full gap-4 lg:grid-cols-3">
      {Array.from({ length: 6 }).map((_, index) => (
        <Card
          key={`skeleton-menu-${index}`}
          className="w-full border border-border/60 shadow-sm rounded-2xl overflow-hidden p-0 gap-0 flex flex-col justify-between bg-card"
        >
          <CardContent className="p-0">
            <Skeleton className="w-full h-44 rounded-none" />
            <div className="px-4 py-3 space-y-2">
              <Skeleton className="w-3/4 h-5 rounded-md" />
              <Skeleton className="w-full h-3 rounded-md" />
              <Skeleton className="w-2/3 h-3 rounded-md" />
            </div>
          </CardContent>
          <CardFooter className="px-4 py-3 flex justify-between items-center border-t border-border/40 bg-muted/15">
            <div className="space-y-1">
              <Skeleton className="w-20 h-5 rounded-md" />
            </div>
            <Skeleton className="size-9 rounded-xl" />
          </CardFooter>
        </Card>
      ))}
    </div>
  );
}
