import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  CheckCircle2,
  FolderTree,
  Package,
  PauseCircle,
  Plus,
} from 'lucide-react';
import { SeoHead } from '@/components/common/SeoHead';
import { OptimizedImage } from '@/components/common/OptimizedImage';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { formatDateID, formatRupiah } from '@/lib/utils';
import { categoryService } from '@/services/categoryService';
import { productService } from '@/services/productService';
import { useSettings } from '@/hooks/useSettings';
import type { Category, Product } from '@/types';

export const AdminDashboardPage: React.FC = () => {
  const { settings } = useSettings();
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let active = true;
    async function load() {
      setIsLoading(true);
      try {
        const [prods, cats] = await Promise.all([
          productService.getAllAdmin(),
          categoryService.getAll(),
        ]);
        if (!active) return;
        setProducts(prods);
        setCategories(cats);
      } finally {
        if (active) setIsLoading(false);
      }
    }
    void load();
    return () => {
      active = false;
    };
  }, []);

  const totalProducts = products.length;
  const totalCategories = categories.length;
  const activeProducts = products.filter((p) => p.is_active).length;
  const inactiveProducts = totalProducts - activeProducts;
  const recentProducts = products.slice(0, 5);

  const stats = [
    {
      label: 'Total Produk',
      value: totalProducts,
      icon: Package,
      note: 'Seluruh item dalam katalog',
    },
    {
      label: 'Total Kategori',
      value: totalCategories,
      icon: FolderTree,
      note: 'Grup pengelompokan produk',
    },
    {
      label: 'Produk Aktif',
      value: activeProducts,
      icon: CheckCircle2,
      note: 'Ditampilkan ke pengunjung',
    },
    {
      label: 'Produk Tidak Aktif',
      value: inactiveProducts,
      icon: PauseCircle,
      note: 'Diarsipkan / disembunyikan',
    },
  ];

  return (
    <>
      <SeoHead title={`Dashboard Admin — ${settings.site_name}`} />

      <div className="space-y-8">
        {/* Header */}
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h1 className="font-display text-3xl font-semibold text-brand-charcoal">
              Ringkasan Dashboard
            </h1>
            <p className="mt-1 text-sm text-muted-foreground">
              Pantau statistik katalog produk dan aktivitas terbaru.
            </p>
          </div>
          <div className="flex flex-wrap gap-2.5">
            <Link to="/admin/produk">
              <Button className="gap-2 rounded-xl">
                <Plus className="h-4 w-4" />
                Kelola Produk
              </Button>
            </Link>
          </div>
        </div>

        {/* Stat Cards */}
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
          {stats.map((stat) => {
            const Icon = stat.icon;
            return (
              <Card key={stat.label} className="border-brand-beige/60">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium text-muted-foreground">
                      {stat.label}
                    </span>
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-cream text-brand-brown">
                      <Icon className="h-5 w-5" />
                    </div>
                  </div>
                  {isLoading ? (
                    <Skeleton className="mt-3 h-9 w-16" />
                  ) : (
                    <p className="mt-3 font-display text-4xl font-semibold text-brand-charcoal">
                      {stat.value}
                    </p>
                  )}
                  <p className="mt-1.5 text-xs text-muted-foreground">{stat.note}</p>
                </CardContent>
              </Card>
            );
          })}
        </div>

        {/* Recent Products Table */}
        <Card className="border-brand-beige/60">
          <CardHeader className="flex flex-row items-center justify-between gap-4">
            <div>
              <CardTitle>Ringkasan Produk Terbaru</CardTitle>
              <p className="mt-1 text-sm text-muted-foreground">
                5 produk paling baru yang tersimpan di katalog.
              </p>
            </div>
            <Link
              to="/admin/produk"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-brand-brown hover:text-brand-charcoal transition-colors"
            >
              Semua Produk
              <ArrowRight className="h-4 w-4" />
            </Link>
          </CardHeader>

          <CardContent>
            {isLoading ? (
              <div className="space-y-3">
                {Array.from({ length: 4 }).map((_, i) => (
                  <Skeleton key={i} className="h-14 w-full" />
                ))}
              </div>
            ) : recentProducts.length === 0 ? (
              <p className="py-8 text-center text-sm text-muted-foreground">
                Belum ada produk yang ditambahkan.
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="border-b border-brand-beige/50 text-xs uppercase tracking-wider text-muted-foreground">
                      <th className="pb-3 pr-4 font-medium">Produk</th>
                      <th className="pb-3 pr-4 font-medium">Kategori</th>
                      <th className="pb-3 pr-4 font-medium">Harga</th>
                      <th className="pb-3 pr-4 font-medium">Status</th>
                      <th className="pb-3 font-medium">Dibuat</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-brand-beige/40">
                    {recentProducts.map((product) => (
                      <tr key={product.id} className="hover:bg-brand-cream/30">
                        <td className="py-3.5 pr-4">
                          <div className="flex items-center gap-3">
                            <div className="h-11 w-14 shrink-0 overflow-hidden rounded-lg bg-brand-cream">
                              <OptimizedImage
                                src={product.main_image}
                                alt={product.name}
                              />
                            </div>
                            <span className="font-medium text-brand-charcoal">
                              {product.name}
                            </span>
                          </div>
                        </td>
                        <td className="py-3.5 pr-4 text-muted-foreground">
                          {product.categoryName || '-'}
                        </td>
                        <td className="py-3.5 pr-4 font-medium text-brand-charcoal">
                          {formatRupiah(product.price)}
                        </td>
                        <td className="py-3.5 pr-4">
                          <Badge variant={product.is_active ? 'success' : 'muted'}>
                            {product.is_active ? 'Aktif' : 'Nonaktif'}
                          </Badge>
                        </td>
                        <td className="py-3.5 text-muted-foreground">
                          {formatDateID(product.created)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </>
  );
};
