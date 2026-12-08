import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { ChevronLeft, ChevronRight, RotateCcw, Search } from 'lucide-react';
import { SeoHead } from '@/components/common/SeoHead';
import { CatalogGridSkeleton } from '@/components/common/LoadingSkeleton';
import { EmptyState } from '@/components/common/EmptyState';
import { ProductCard } from '@/components/products/ProductCard';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { categoryService } from '@/services/categoryService';
import { productService } from '@/services/productService';
import { useSettings } from '@/hooks/useSettings';
import type { Category, Product, ProductSortOption } from '@/types';

const ITEMS_PER_PAGE = 6;

const PRICE_RANGES = [
  { value: 'all', label: 'Semua Harga', min: undefined, max: undefined },
  { value: 'under-5', label: 'Di bawah Rp 5 jt', min: undefined, max: 5000000 },
  { value: '5-10', label: 'Rp 5 jt – Rp 10 jt', min: 5000000, max: 10000000 },
  { value: '10-15', label: 'Rp 10 jt – Rp 15 jt', min: 10000000, max: 15000000 },
  { value: 'above-15', label: 'Di atas Rp 15 jt', min: 15000000, max: undefined },
];

export const CatalogPage: React.FC = () => {
  const { settings } = useSettings();
  const [searchParams, setSearchParams] = useSearchParams();

  const initialCategory = searchParams.get('kategori') || 'all';

  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState(initialCategory);
  const [priceRangeKey, setPriceRangeKey] = useState('all');
  const [sort, setSort] = useState<ProductSortOption>('newest');
  const [page, setPage] = useState(1);

  const [categories, setCategories] = useState<Category[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [totalItems, setTotalItems] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const paramCat = searchParams.get('kategori') || 'all';
    setSelectedCategory(paramCat);
    setPage(1);
  }, [searchParams]);

  useEffect(() => {
    categoryService
      .getAll()
      .then(setCategories)
      .catch(() => setCategories([]));
  }, []);

  const activeRange = useMemo(
    () => PRICE_RANGES.find((r) => r.value === priceRangeKey) || PRICE_RANGES[0],
    [priceRangeKey],
  );

  const fetchProducts = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const result = await productService.getList({
        search,
        category: selectedCategory,
        minPrice: activeRange.min,
        maxPrice: activeRange.max,
        sort,
        onlyActive: true,
        page,
        perPage: ITEMS_PER_PAGE,
      });
      setProducts(result.items);
      setTotalItems(result.totalItems);
      setTotalPages(result.totalPages);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Gagal memuat daftar produk.',
      );
    } finally {
      setIsLoading(false);
    }
  }, [search, selectedCategory, activeRange.min, activeRange.max, sort, page]);

  useEffect(() => {
    void fetchProducts();
  }, [fetchProducts]);

  const handleCategoryChange = (value: string) => {
    setSelectedCategory(value);
    setPage(1);
    if (value === 'all') {
      searchParams.delete('kategori');
    } else {
      searchParams.set('kategori', value);
    }
    setSearchParams(searchParams, { replace: true });
  };

  const handleResetFilters = () => {
    setSearch('');
    setPriceRangeKey('all');
    setSort('newest');
    handleCategoryChange('all');
  };

  const hasActiveFilters =
    search.trim() !== '' ||
    selectedCategory !== 'all' ||
    priceRangeKey !== 'all' ||
    sort !== 'newest';

  return (
    <>
      <SeoHead
        title={`Katalog Produk — ${settings.site_name}`}
        description="Jelajahi seluruh koleksi furniture minimalis modern berdasarkan kategori, rentang harga, dan material."
      />

      <section className="container pt-10 pb-8 md:pt-14">
        <div className="flex flex-col justify-between gap-4 border-b border-brand-charcoal/[0.06] pb-8 md:flex-row md:items-end">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-brand-brown">
              Koleksi
            </p>
            <h1 className="mt-1.5 font-display text-3xl font-semibold text-brand-charcoal sm:text-4xl">
              Katalog Furniture
            </h1>
          </div>
          <p className="max-w-md text-sm text-muted-foreground">
            Temukan furnitur minimalis berdasarkan kategori, rentang harga, dan material pilihan.
          </p>
        </div>

        {/* Category Pills */}
        {categories.length > 0 && (
          <div className="mt-6 flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => handleCategoryChange('all')}
              className={`rounded-full px-4 py-1.5 text-xs font-medium transition-colors ${
                selectedCategory === 'all'
                  ? 'bg-brand-charcoal text-brand-offwhite'
                  : 'bg-brand-cream/75 text-brand-charcoal/75 hover:bg-brand-cream hover:text-brand-charcoal'
              }`}
            >
              Semua
            </button>
            {categories.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => handleCategoryChange(cat.slug)}
                className={`rounded-full px-4 py-1.5 text-xs font-medium transition-colors ${
                  selectedCategory === cat.slug || selectedCategory === cat.id
                    ? 'bg-brand-charcoal text-brand-offwhite'
                    : 'bg-brand-cream/75 text-brand-charcoal/75 hover:bg-brand-cream hover:text-brand-charcoal'
                }`}
              >
                {cat.name}
              </button>
            ))}
          </div>
        )}

        {/* Search, Price & Sort Bar */}
        <div className="mt-5 grid grid-cols-1 gap-3 rounded-2xl bg-white p-3.5 ring-1 ring-brand-charcoal/[0.06] sm:grid-cols-2 lg:grid-cols-12">
          <div className="relative lg:col-span-6">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              type="search"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Cari nama produk atau material..."
              aria-label="Cari produk"
              className="pl-10"
            />
          </div>

          <div className="lg:col-span-3">
            <Select
              value={priceRangeKey}
              onChange={(e) => {
                setPriceRangeKey(e.target.value);
                setPage(1);
              }}
              aria-label="Filter rentang harga"
            >
              {PRICE_RANGES.map((range) => (
                <option key={range.value} value={range.value}>
                  {range.label}
                </option>
              ))}
            </Select>
          </div>

          <div className="lg:col-span-3">
            <Select
              value={sort}
              onChange={(e) => {
                setSort(e.target.value as ProductSortOption);
                setPage(1);
              }}
              aria-label="Urutkan produk"
            >
              <option value="newest">Terbaru</option>
              <option value="price_asc">Harga Termurah</option>
              <option value="price_desc">Harga Termahal</option>
            </Select>
          </div>
        </div>

        <div className="mt-4 flex items-center justify-between text-xs text-muted-foreground">
          <span>
            Menampilkan <strong className="text-brand-charcoal">{products.length}</strong> dari{' '}
            <strong className="text-brand-charcoal">{totalItems}</strong> produk
          </span>
          {hasActiveFilters && (
            <button
              type="button"
              onClick={handleResetFilters}
              className="inline-flex items-center gap-1.5 font-medium text-brand-brown hover:text-brand-charcoal transition-colors"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset Filter
            </button>
          )}
        </div>
      </section>

      <section className="container pb-16">
        {error ? (
          <EmptyState
            title="Gagal Memuat Katalog"
            description={error}
            actionLabel="Coba Lagi"
            onAction={() => void fetchProducts()}
          />
        ) : isLoading ? (
          <CatalogGridSkeleton count={6} />
        ) : products.length === 0 ? (
          <EmptyState
            title="Produk Tidak Ditemukan"
            description="Tidak ada produk yang cocok dengan kata kunci atau filter yang dipilih."
            actionLabel="Reset Filter"
            onAction={handleResetFilters}
          />
        ) : (
          <>
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {products.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>

            {totalPages > 1 && (
              <nav
                aria-label="Navigasi halaman katalog"
                className="mt-10 flex items-center justify-center gap-2"
              >
                <Button
                  variant="outline"
                  size="sm"
                  disabled={page <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                >
                  <ChevronLeft className="h-4 w-4" />
                  Sebelumnya
                </Button>

                <div className="flex items-center gap-1.5">
                  {Array.from({ length: totalPages }, (_, i) => i + 1).map((num) => (
                    <button
                      key={num}
                      type="button"
                      onClick={() => setPage(num)}
                      aria-current={num === page ? 'page' : undefined}
                      className={`h-9 w-9 rounded-lg text-sm font-medium transition-colors ${
                        num === page
                          ? 'bg-brand-charcoal text-brand-offwhite'
                          : 'bg-white text-brand-charcoal ring-1 ring-brand-charcoal/10 hover:bg-brand-cream'
                      }`}
                    >
                      {num}
                    </button>
                  ))}
                </div>

                <Button
                  variant="outline"
                  size="sm"
                  disabled={page >= totalPages}
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                >
                  Berikutnya
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </nav>
            )}
          </>
        )}
      </section>
    </>
  );
};
