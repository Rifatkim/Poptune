import { Skeleton } from '@/components/ui/Skeleton';

export default function AppRouteLoading() {
  return (
    <div className="flex flex-col gap-4 px-[20px] pt-[calc(20px+env(safe-area-inset-top,0px))] pb-8">
      <Skeleton className="h-9 w-44" />
      <div className="flex gap-2">
        <Skeleton className="h-11 w-24 rounded-full" />
        <Skeleton className="h-11 w-24 rounded-full" />
        <Skeleton className="h-11 w-24 rounded-full" />
      </div>
      <Skeleton className="h-[92px] w-full" />
      <div className="grid grid-cols-2 gap-3">
        <Skeleton className="aspect-[4/5] w-full" />
        <Skeleton className="aspect-[4/5] w-full" />
      </div>
    </div>
  );
}
