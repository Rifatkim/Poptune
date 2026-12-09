import { Suspense } from 'react';
import { SearchClient } from '@/components/search/SearchClient';
import { Skeleton } from '@/components/ui/Skeleton';

export default function SearchPage() {
  return (
    <Suspense
      fallback={
        <div className="flex flex-col gap-3 px-5 pt-8">
          <Skeleton className="h-12 w-full" />
          <div className="grid grid-cols-2 gap-3">
            <Skeleton className="h-24 w-full" />
            <Skeleton className="h-24 w-full" />
          </div>
        </div>
      }
    >
      <SearchClient />
    </Suspense>
  );
}
