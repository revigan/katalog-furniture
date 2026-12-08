import React, { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Layers,
  MessageCircle,
  Palette,
  Ruler,
  Tag,
} from 'lucide-react';
import { SeoHead } from '@/components/common/SeoHead';
import { ProductDetailSkeleton } from '@/components/common/LoadingSkeleton';
import { EmptyState } from '@/components/common/EmptyState';
import { OptimizedImage } from '@/components/common/OptimizedImage';
import { ProductCard } from '@/components/products/ProductCard';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { buildWhatsAppUrl, formatRupiah } from '@/lib/utils';
import { productService } from '@/services/productService';
import { useSettings } from '@/hooks/useSettings';
import type { Product } from '@/types';

export const ProductDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { settings } = useSettings();

  const [product, setProduct] = useState<Product | null>(null);
  const [relatedProducts, setRelatedProducts] = useState<Product[]>([]);
  const [activeImage, setActiveImage] = useState<string>('');
  const [selectedColor, setSelectedColor] = useState<string>('');
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let active = true;
    async function load() {
      if (!id) return;
      setIsLoading(true);
      try {
        const found = await productService.getByIdOrSlug(id);
        if (!active) return;
        setProduct(found);
        if (found) {
          const allImages = Array.from(
            new Set([found.main_image, ...found.gallery].filter(Boolean)),
          );
          setActiveImage(allImages[0] || '');
          const colorVariants = found.color
            .split('/')
            .map((c) => c.trim())
            .filter(Boolean);
          setSelectedColor(colorVariants[0] || found.color);
          const related = await productService.getRelated(found, 4);
          if (active) setRelatedProducts(related);
        }
      } catch {
        if (active) setProduct(null);
      } finally {
        if (active) setIsLoading(false);
      }
    }
    void load();
    return () => {
      active = false;
    };
  }, [id]);

  const galleryImages = useMemo(() => {
    if (!product) return [];
    return Array.from(
      new Set([product.main_image, ...product.gallery].filter(Boolean)),
    );
  }, [product]);

  const colorOptions = useMemo(() => {
    if (!product?.color) return [];
    return product.color
      .split('/')
      .map((item) => item.trim())
      .filter(Boolean);
  }, [product]);

  const whatsappHref = useMemo(() => {
    if (!product) return null;
    const variantNote = selectedColor ? `${product.name} (${selectedColor})` : product.name;
    return buildWhatsAppUrl(settings.whatsapp, variantNote);
  }, [product, selectedColor, settings.whatsapp]);

  if (isLoading) {
    return (
      <div className="container py-12 md:py-16">
        <ProductDetailSkeleton />
      </div>
    );
  }

  if (!product || !product.is_active) {
    return (
      <div className="container py-16">
        <EmptyState
          title="Produk Tidak Tersedia"
          description="Produk yang Anda cari tidak ditemukan atau sedang tidak aktif di katalog."
          actionLabel="Kembali ke Katalog"
          onAction={() => {
            window.location.href = '/katalog';
          }}
        />
      </div>
    );
  }

  return (
    <>
      <SeoHead
        title={`${product.name} — ${settings.site_name}`}
        description={product.description.slice(0, 155)}
      />

      <div className="container py-10 md:py-14">
        {/* Breadcrumb */}
        <nav aria-label="Breadcrumb" className="mb-8 flex items-center gap-2 text-xs text-muted-foreground">
          <Link
            to="/katalog"
            className="inline-flex items-center gap-1.5 font-medium text-brand-brown hover:text-brand-charcoal transition-colors"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Kembali ke Katalog
          </Link>
          <span>/</span>
          {product.categoryName && (
            <>
              <Link
                to={`/katalog?kategori=${encodeURIComponent(product.categorySlug || product.category)}`}
                className="hover:text-brand-charcoal transition-colors"
              >
                {product.categoryName}
              </Link>
              <span>/</span>
            </>
          )}
          <span className="truncate text-brand-charcoal">{product.name}</span>
        </nav>

        {/* Main Detail Grid */}
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Gallery */}
          <div className="space-y-4 lg:col-span-7">
            <div className="overflow-hidden rounded-3xl border border-brand-beige/60 bg-brand-cream shadow-card">
              <OptimizedImage
                src={activeImage || product.main_image}
                alt={product.name}
                loading="eager"
                className="aspect-[4/3] w-full object-cover"
              />
            </div>

            {galleryImages.length > 1 && (
              <div className="grid grid-cols-4 gap-3 sm:grid-cols-5">
                {galleryImages.map((imgUrl, idx) => {
                  const isSelected = imgUrl === activeImage;
                  return (
                    <button
                      key={`${imgUrl}-${idx}`}
                      type="button"
                      onClick={() => setActiveImage(imgUrl)}
                      aria-label={`Lihat foto ${idx + 1}`}
                      className={`overflow-hidden rounded-xl border-2 transition-all ${
                        isSelected
                          ? 'border-brand-brown shadow-sm'
                          : 'border-transparent opacity-75 hover:opacity-100'
                      }`}
                    >
                      <OptimizedImage
                        src={imgUrl}
                        alt={`${product.name} tampilan ${idx + 1}`}
                        className="aspect-square w-full object-cover"
                      />
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Product Info */}
          <div className="space-y-6 lg:col-span-5">
            <div>
              <Link
                to={`/katalog?kategori=${encodeURIComponent(product.categorySlug || product.category)}`}
              >
                <Badge className="mb-3 gap-1.5 px-3 py-1 text-brand-brown">
                  <Tag className="h-3 w-3" />
                  {product.categoryName || 'Furniture'}
                </Badge>
              </Link>

              <h1 className="font-display text-3xl font-semibold leading-tight text-brand-charcoal sm:text-4xl">
                {product.name}
              </h1>

              <p className="mt-3 text-2xl font-semibold text-brand-charcoal">
                {formatRupiah(product.price)}
              </p>
            </div>

            <div className="border-t border-brand-beige/50 pt-5">
              <h2 className="text-xs font-semibold uppercase tracking-[0.16em] text-brand-brown">
                Deskripsi Produk
              </h2>
              <p className="mt-2.5 text-sm leading-relaxed text-brand-charcoal/85 sm:text-base">
                {product.description}
              </p>
            </div>

            {/* Color / Variant Selector */}
            {colorOptions.length > 0 && (
              <div className="space-y-2.5 border-t border-brand-beige/50 pt-5">
                <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-brand-brown">
                  <Palette className="h-3.5 w-3.5" />
                  <span>Varian Warna / Finishing</span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {colorOptions.map((color) => (
                    <button
                      key={color}
                      type="button"
                      onClick={() => setSelectedColor(color)}
                      className={`rounded-lg border px-3.5 py-2 text-xs font-medium transition-all ${
                        selectedColor === color
                          ? 'border-brand-brown bg-brand-cream text-brand-charcoal shadow-xs'
                          : 'border-brand-beige/60 bg-white text-muted-foreground hover:border-brand-brown/50'
                      }`}
                    >
                      {color}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Specifications */}
            <div className="space-y-3 rounded-2xl border border-brand-beige/50 bg-brand-cream/40 p-5">
              <h2 className="text-xs font-semibold uppercase tracking-[0.16em] text-brand-brown">
                Spesifikasi Teknis
              </h2>
              <dl className="divide-y divide-brand-beige/40 text-sm">
                <div className="flex items-start justify-between gap-4 py-2.5">
                  <dt className="flex items-center gap-2 text-muted-foreground">
                    <Layers className="h-4 w-4 text-brand-brown" />
                    Material
                  </dt>
                  <dd className="text-right font-medium text-brand-charcoal">
                    {product.material || '-'}
                  </dd>
                </div>
                <div className="flex items-start justify-between gap-4 py-2.5">
                  <dt className="flex items-center gap-2 text-muted-foreground">
                    <Ruler className="h-4 w-4 text-brand-brown" />
                    Dimensi
                  </dt>
                  <dd className="text-right font-medium text-brand-charcoal">
                    {product.dimensions || '-'}
                  </dd>
                </div>
                <div className="flex items-start justify-between gap-4 py-2.5">
                  <dt className="flex items-center gap-2 text-muted-foreground">
                    <Palette className="h-4 w-4 text-brand-brown" />
                    Warna
                  </dt>
                  <dd className="text-right font-medium text-brand-charcoal">
                    {product.color || '-'}
                  </dd>
                </div>
              </dl>
            </div>

            {/* WhatsApp CTA */}
            <div className="pt-2">
              {whatsappHref ? (
                <a
                  href={whatsappHref}
                  target="_blank"
                  rel="noreferrer"
                  className="block"
                >
                  <Button size="lg" className="w-full gap-2.5 rounded-xl">
                    <MessageCircle className="h-5 w-5" />
                    Hubungi Kami via WhatsApp
                  </Button>
                </a>
              ) : (
                <div className="space-y-2">
                  <Button
                    size="lg"
                    disabled
                    className="w-full gap-2.5 rounded-xl"
                  >
                    <MessageCircle className="h-5 w-5" />
                    Nomor WhatsApp Belum Dikonfigurasi
                  </Button>
                  <p className="text-center text-xs text-muted-foreground">
                    Silakan hubungi kami melalui email{' '}
                    <a
                      href={`mailto:${settings.email}`}
                      className="font-medium text-brand-brown underline"
                    >
                      {settings.email}
                    </a>
                    .
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Related Products */}
        {relatedProducts.length > 0 && (
          <section className="mt-20 border-t border-brand-beige/40 pt-14">
            <div className="mb-8 flex items-end justify-between">
              <div>
                <span className="text-xs font-semibold uppercase tracking-[0.18em] text-brand-brown">
                  Inspirasi Lainnya
                </span>
                <h2 className="mt-1.5 font-display text-3xl font-semibold text-brand-charcoal">
                  Produk Terkait
                </h2>
              </div>
              <Link
                to="/katalog"
                className="text-sm font-medium text-brand-brown hover:text-brand-charcoal transition-colors"
              >
                Lihat Semua →
              </Link>
            </div>
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {relatedProducts.map((item) => (
                <ProductCard key={item.id} product={item} />
              ))}
            </div>
          </section>
        )}
      </div>
    </>
  );
};
