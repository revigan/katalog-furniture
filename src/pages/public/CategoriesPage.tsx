import React, { useEffect, useState } from 'react';
import { SeoHead } from '@/components/common/SeoHead';
import { CategoryGridSkeleton } from '@/components/common/LoadingSkeleton';
import { EmptyState } from '@/components/common/EmptyState';
import { CategoryCard } from '@/components/categories/CategoryCard';
import { categoryService } from '@/services/categoryService';
import { productService } from '@/services/productService';
import { useSettings } from '@/hooks/useSettings';
import type { Category } from '@/types';

export const CategoriesPage: React.FC = () => {
  const { settings } = useSettings();
  const [categories, setCategories] = useState<Category[]>([]);
  const [counts, setCounts] = useState<Record<string, number>>({});
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    async function load() {
      setIsLoading(true);
      setError(null);
      try {
        const [cats, productsRes] = await Promise.all([
          categoryService.getAll(),
          productService.getList({ onlyActive: true, perPage: 200 }),
        ]);
        if (!active) return;
        const map: Record<string, number> = {};
        for (const p of productsRes.items) {
          map[p.category] = (map[p.category] || 0) + 1;
        }
        setCategories(cats);
        setCounts(map);
      } catch (err) {
        if (active) {
          setError(
            err instanceof Error ? err.message : 'Gagal memuat kategori.',
          );
        }
      } finally {
        if (active) setIsLoading(false);
      }
    }
    void load();
    return () => {
      active = false;
    };
  }, []);

  return (
    <>
      <SeoHead
        title={`Kategori Furniture — ${settings.site_name}`}
        description="Telusuri kategori furniture mulai dari sofa ruang tamu, meja makan kayu solid, kursi lounge, hingga lemari penyimpanan."
      />

      <section className="container pt-10 pb-8 md:pt-14">
        <div className="flex flex-col justify-between gap-4 border-b border-brand-charcoal/[0.06] pb-8 md:flex-row md:items-end">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-brand-brown">
              Eksplorasi Ruang
            </p>
            <h1 className="mt-1.5 font-display text-3xl font-semibold text-brand-charcoal sm:text-4xl">
              Kategori Furniture
            </h1>
          </div>
          <p className="max-w-md text-sm text-muted-foreground">
            Pilih kategori furnitur untuk melihat produk dengan detail material dan dimensi yang lengkap.
          </p>
        </div>
      </section>

      <section className="container pb-16">
        {error ? (
          <EmptyState
            title="Gagal Memuat Kategori"
            description={error}
          />
        ) : isLoading ? (
          <CategoryGridSkeleton count={6} />
        ) : categories.length === 0 ? (
          <EmptyState
            title="Belum Ada Kategori"
            description="Kategori produk belum tersedia saat ini."
          />
        ) : (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {categories.map((category) => (
              <CategoryCard
                key={category.id}
                category={category}
                productCount={counts[category.id] || 0}
              />
            ))}
          </div>
        )}
      </section>
    </>
  );
};
