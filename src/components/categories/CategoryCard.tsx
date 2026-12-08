import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { OptimizedImage } from '@/components/common/OptimizedImage';
import type { Category } from '@/types';

interface CategoryCardProps {
  category: Category;
  productCount?: number;
}

export const CategoryCard: React.FC<CategoryCardProps> = ({
  category,
  productCount,
}) => {
  return (
    <Link
      to={`/katalog?kategori=${encodeURIComponent(category.slug)}`}
      className="group flex flex-col overflow-hidden rounded-2xl bg-white ring-1 ring-brand-charcoal/[0.06] transition-all duration-300 hover:-translate-y-0.5 hover:ring-brand-brown/35 hover:shadow-soft"
    >
      <div className="relative aspect-[4/3] overflow-hidden bg-brand-cream/60">
        <OptimizedImage
          src={category.image}
          alt={category.name}
          className="transition-transform duration-500 ease-out group-hover:scale-[1.03]"
        />
      </div>
      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-base font-semibold tracking-tight text-brand-charcoal transition-colors group-hover:text-brand-brown">
            {category.name}
          </h3>
          <ArrowRight className="h-4 w-4 shrink-0 text-brand-brown/70 transition-transform duration-200 group-hover:translate-x-1 group-hover:text-brand-brown" />
        </div>
        <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-muted-foreground sm:text-sm">
          {category.description}
        </p>
        {typeof productCount === 'number' && (
          <span className="mt-3 inline-block text-xs font-medium text-brand-brown">
            {productCount} produk
          </span>
        )}
      </div>
    </Link>
  );
};
