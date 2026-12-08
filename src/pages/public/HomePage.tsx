import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Compass,
  Layers,
  MessageCircle,
  ShieldCheck,
} from 'lucide-react';
import { SeoHead } from '@/components/common/SeoHead';
import {
  CatalogGridSkeleton,
  CategoryGridSkeleton,
} from '@/components/common/LoadingSkeleton';
import { ProductCard } from '@/components/products/ProductCard';
import { CategoryCard } from '@/components/categories/CategoryCard';
import { Button } from '@/components/ui/button';
import { HERO_IMAGE } from '@/data/mockData';
import { categoryService } from '@/services/categoryService';
import { productService } from '@/services/productService';
import { useSettings } from '@/hooks/useSettings';
import type { Category, Product } from '@/types';

const ADVANTAGES = [
  {
    icon: Layers,
    title: 'Material Kayu Solid',
    description:
      'Kayu oak, ash, dan jati pilihan dengan finishing alami yang tahan lama.',
  },
  {
    icon: Compass,
    title: 'Proporsi Skandinavia',
    description:
      'Garis desain bersih, warna netral hangat, dan ergonomi seimbang.',
  },
  {
    icon: ShieldCheck,
    title: 'Pengerjaan Presisi',
    description:
      'Dikerjakan perajin berpengalaman dengan kontrol kualitas yang ketat.',
  },
  {
    icon: MessageCircle,
    title: 'Konsultasi Personal',
    description:
      'Diskusikan ukuran, material, dan warna langsung bersama tim kami.',
  },
];

export const HomePage: React.FC = () => {
  const { settings } = useSettings();
  const [categories, setCategories] = useState<Category[]>([]);
  const [latestProducts, setLatestProducts] = useState<Product[]>([]);
  const [featuredProducts, setFeaturedProducts] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    async function load() {
      setIsLoading(true);
      setError(null);
      try {
        const [cats, latest, featured] = await Promise.all([
          categoryService.getAll(),
          productService.getLatest(4),
          productService.getFeatured(4),
        ]);
        if (!active) return;
        setCategories(cats.slice(0, 4));
        setLatestProducts(latest);
        setFeaturedProducts(featured);
      } catch (err) {
        if (active) {
          setError(
            err instanceof Error ? err.message : 'Gagal memuat data katalog.',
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
        title={`${settings.site_name} — Koleksi Furniture Minimalis Modern`}
        description={settings.description}
      />

      {/* Hero Section */}
      <section className="border-b border-brand-charcoal/[0.06] bg-brand-cream/45">
        <div className="container py-12 md:py-20">
          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-14">
            <div className="space-y-6 lg:col-span-5">
              <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-brand-brown">
                Minimalist Scandinavian Living
              </p>

              <h1 className="font-display text-4xl font-semibold leading-[1.12] tracking-tight text-brand-charcoal sm:text-5xl">
                Desain Tenang untuk Ruang yang Nyaman.
              </h1>

              <p className="max-w-md text-sm leading-relaxed text-muted-foreground sm:text-base">
                Kurasi furnitur minimalis modern dengan material kayu solid alami, kain bernapas, dan proporsi yang harmonis.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <Link to="/katalog">
                  <Button size="lg" className="gap-2 rounded-xl px-6">
                    Jelajahi Katalog
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                </Link>
                <Link to="/kategori">
                  <Button variant="ghost" size="lg" className="rounded-xl">
                    Lihat Kategori
                  </Button>
                </Link>
              </div>
            </div>

            <div className="lg:col-span-7">
              <div className="overflow-hidden rounded-3xl bg-brand-cream ring-1 ring-brand-charcoal/[0.06]">
                <img
                  src={HERO_IMAGE}
                  alt="Ruang tamu minimalis modern dengan sofa linen dan meja kopi travertine"
                  className="aspect-[16/10] w-full object-cover"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Categories */}
      <section className="py-14 md:py-20">
        <div className="container">
          <div className="mb-8 flex items-end justify-between gap-4">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-brand-brown">
                Kategori
              </p>
              <h2 className="mt-1.5 font-display text-2xl font-semibold text-brand-charcoal sm:text-3xl">
                Kategori Unggulan
              </h2>
            </div>
            <Link
              to="/kategori"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-brand-brown transition-colors hover:text-brand-charcoal"
            >
              Semua Kategori
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          {error && (
            <div className="mb-8 rounded-2xl border border-brand-beige bg-brand-cream/70 p-4 text-sm text-brand-charcoal">
              {error}
            </div>
          )}

          {isLoading ? (
            <CategoryGridSkeleton count={4} />
          ) : (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {categories.map((category) => (
                <CategoryCard key={category.id} category={category} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Featured Products */}
      <section className="border-y border-brand-charcoal/[0.06] bg-brand-cream/40 py-14 md:py-20">
        <div className="container">
          <div className="mb-8 flex items-end justify-between gap-4">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-brand-brown">
                Pilihan Studio
              </p>
              <h2 className="mt-1.5 font-display text-2xl font-semibold text-brand-charcoal sm:text-3xl">
                Produk Unggulan
              </h2>
            </div>
            <Link
              to="/katalog"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-brand-brown transition-colors hover:text-brand-charcoal"
            >
              Semua Produk
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          {isLoading ? (
            <CatalogGridSkeleton count={4} />
          ) : (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {featuredProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Latest Products */}
      <section className="py-14 md:py-20">
        <div className="container">
          <div className="mb-8 flex items-end justify-between gap-4">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-brand-brown">
                Koleksi Baru
              </p>
              <h2 className="mt-1.5 font-display text-2xl font-semibold text-brand-charcoal sm:text-3xl">
                Produk Terbaru
              </h2>
            </div>
            <Link
              to="/katalog"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-brand-brown transition-colors hover:text-brand-charcoal"
            >
              Lihat Katalog
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          {isLoading ? (
            <CatalogGridSkeleton count={4} />
          ) : (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {latestProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Advantages */}
      <section className="border-t border-brand-charcoal/[0.06] bg-brand-cream/35 py-14 md:py-20">
        <div className="container">
          <div className="mb-10 max-w-xl">
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-brand-brown">
              Keunggulan Katalog
            </p>
            <h2 className="mt-1.5 font-display text-2xl font-semibold text-brand-charcoal sm:text-3xl">
              Kualitas Material & Desain yang Terukur
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {ADVANTAGES.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="rounded-2xl bg-white p-6 ring-1 ring-brand-charcoal/[0.06]"
                >
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-cream text-brand-brown">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="mt-4 text-sm font-semibold text-brand-charcoal">
                    {item.title}
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
                    {item.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </>
  );
};
