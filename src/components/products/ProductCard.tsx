import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { OptimizedImage } from '@/components/common/OptimizedImage';
import { formatRupiah } from '@/lib/utils';
import type { Product } from '@/types';

interface ProductCardProps {
  product: Product;
}

export const ProductCard: React.FC<ProductCardProps> = ({ product }) => {
  const detailPath = `/produk/${product.slug || product.id}`;

  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl bg-white ring-1 ring-brand-charcoal/[0.06] transition-all duration-300 hover:-translate-y-0.5 hover:ring-brand-brown/35 hover:shadow-soft">
      <Link
        to={detailPath}
        className="relative block aspect-[4/3] overflow-hidden bg-brand-cream/60"
      >
        <OptimizedImage
          src={product.main_image}
          alt={product.name}
          className="transition-transform duration-500 ease-out group-hover:scale-[1.03]"
        />
      </Link>

      <div className="flex flex-1 flex-col p-5">
        <span className="text-[11px] font-medium uppercase tracking-[0.12em] text-brand-brown">
          {product.categoryName || 'Furniture'}
        </span>

        <Link to={detailPath} className="mt-1 block">
          <h3 className="line-clamp-2 text-[15px] font-semibold leading-snug text-brand-charcoal transition-colors group-hover:text-brand-brown">
            {product.name}
          </h3>
        </Link>

        <p className="mt-1.5 text-sm font-semibold text-brand-charcoal/90">
          {formatRupiah(product.price)}
        </p>

        <div className="mt-auto pt-4">
          <Link
            to={detailPath}
            className="inline-flex w-full items-center justify-between rounded-xl bg-brand-cream/70 px-4 py-2.5 text-xs font-medium text-brand-charcoal transition-all duration-200 hover:bg-brand-charcoal hover:text-brand-offwhite"
          >
            <span>Lihat Detail</span>
            <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </Link>
        </div>
      </div>
    </article>
  );
};
