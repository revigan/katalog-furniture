import { Skeleton } from '@/components/ui/skeleton';

export const ProductCardSkeleton: React.FC = () => (
  <div className="overflow-hidden rounded-2xl border border-brand-beige/40 bg-white">
    <Skeleton className="aspect-[4/3] w-full rounded-none" />
    <div className="space-y-3 p-5">
      <Skeleton className="h-4 w-20" />
      <Skeleton className="h-5 w-3/4" />
      <Skeleton className="h-5 w-1/2" />
      <Skeleton className="mt-4 h-9 w-full" />
    </div>
  </div>
);

export const CatalogGridSkeleton: React.FC<{ count?: number }> = ({ count = 6 }) => (
  <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
    {Array.from({ length: count }).map((_, index) => (
      <ProductCardSkeleton key={index} />
    ))}
  </div>
);

export const CategoryGridSkeleton: React.FC<{ count?: number }> = ({ count = 4 }) => (
  <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
    {Array.from({ length: count }).map((_, index) => (
      <div
        key={index}
        className="overflow-hidden rounded-2xl border border-brand-beige/40 bg-white"
      >
        <Skeleton className="aspect-[4/3] w-full rounded-none" />
        <div className="space-y-2 p-5">
          <Skeleton className="h-5 w-2/3" />
          <Skeleton className="h-4 w-full" />
        </div>
      </div>
    ))}
  </div>
);

export const ProductDetailSkeleton: React.FC = () => (
  <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
    <div className="space-y-4 lg:col-span-7">
      <Skeleton className="aspect-[4/3] w-full rounded-2xl" />
      <div className="grid grid-cols-4 gap-3">
        <Skeleton className="aspect-square w-full rounded-xl" />
        <Skeleton className="aspect-square w-full rounded-xl" />
        <Skeleton className="aspect-square w-full rounded-xl" />
      </div>
    </div>
    <div className="space-y-4 lg:col-span-5">
      <Skeleton className="h-5 w-28" />
      <Skeleton className="h-10 w-3/4" />
      <Skeleton className="h-7 w-44" />
      <Skeleton className="h-28 w-full" />
      <Skeleton className="h-12 w-full" />
    </div>
  </div>
);
