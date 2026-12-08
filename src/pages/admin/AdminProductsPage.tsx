import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Edit2, Plus, Search, Trash2 } from 'lucide-react';
import { SeoHead } from '@/components/common/SeoHead';
import { OptimizedImage } from '@/components/common/OptimizedImage';
import { EmptyState } from '@/components/common/EmptyState';
import { ProductFormDialog } from '@/components/admin/ProductFormDialog';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Dialog, DialogHeader } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
import { Switch } from '@/components/ui/switch';
import { formatDateID, formatRupiah } from '@/lib/utils';
import { categoryService } from '@/services/categoryService';
import { productService } from '@/services/productService';
import { useSettings } from '@/hooks/useSettings';
import type { Category, Product, ProductFormInput } from '@/types';

export const AdminProductsPage: React.FC = () => {
  const { settings } = useSettings();

  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'inactive'>('all');
  const [isLoading, setIsLoading] = useState(true);

  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Product | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const loadData = useCallback(async () => {
    setIsLoading(true);
    try {
      const [prods, cats] = await Promise.all([
        productService.getAllAdmin(),
        categoryService.getAll(),
      ]);
      setProducts(prods);
      setCategories(cats);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const filteredProducts = useMemo(() => {
    return products.filter((p) => {
      if (statusFilter === 'active' && !p.is_active) return false;
      if (statusFilter === 'inactive' && p.is_active) return false;
      if (search.trim()) {
        const q = search.trim().toLowerCase();
        return (
          p.name.toLowerCase().includes(q) ||
          (p.categoryName ?? '').toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [products, search, statusFilter]);

  const handleSaveProduct = async (data: ProductFormInput, editingId?: string) => {
    if (editingId) {
      await productService.update(editingId, data);
    } else {
      await productService.create(data);
    }
    await loadData();
  };

  const handleToggleActive = async (product: Product, nextState: boolean) => {
    setProducts((prev) =>
      prev.map((item) =>
        item.id === product.id ? { ...item, is_active: nextState } : item,
      ),
    );
    await productService.toggleActive(product.id, nextState);
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setIsDeleting(true);
    try {
      await productService.remove(deleteTarget.id);
      setDeleteTarget(null);
      await loadData();
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <>
      <SeoHead title={`Manajemen Produk — ${settings.site_name}`} />

      <div className="space-y-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h1 className="font-display text-3xl font-semibold text-brand-charcoal">
              Manajemen Produk
            </h1>
            <p className="mt-1 text-sm text-muted-foreground">
              Tambah, perbarui, atur status aktif, dan kelola foto produk katalog.
            </p>
          </div>
          <Button
            onClick={() => {
              setEditingProduct(null);
              setDialogOpen(true);
            }}
            className="gap-2 rounded-xl"
          >
            <Plus className="h-4 w-4" />
            Tambah Produk
          </Button>
        </div>

        {/* Search & Filter */}
        <Card className="border-brand-beige/60">
          <CardContent className="p-4">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-12">
              <div className="relative sm:col-span-8">
                <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  type="search"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Cari nama produk atau kategori..."
                  className="pl-10"
                />
              </div>
              <div className="sm:col-span-4">
                <Select
                  value={statusFilter}
                  onChange={(e) =>
                    setStatusFilter(e.target.value as 'all' | 'active' | 'inactive')
                  }
                  aria-label="Filter status produk"
                >
                  <option value="all">Semua Status</option>
                  <option value="active">Aktif</option>
                  <option value="inactive">Tidak Aktif</option>
                </Select>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Product Table */}
        <Card className="border-brand-beige/60">
          <CardContent className="p-0">
            {isLoading ? (
              <div className="space-y-3 p-6">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Skeleton key={i} className="h-14 w-full" />
                ))}
              </div>
            ) : filteredProducts.length === 0 ? (
              <div className="p-6">
                <EmptyState
                  title="Tidak Ada Produk"
                  description="Belum ada produk yang cocok dengan filter Anda."
                  actionLabel="Tambah Produk Baru"
                  onAction={() => {
                    setEditingProduct(null);
                    setDialogOpen(true);
                  }}
                />
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="border-b border-brand-beige/50 bg-brand-cream/40 text-xs uppercase tracking-wider text-muted-foreground">
                      <th className="px-6 py-3.5 font-medium">Produk</th>
                      <th className="px-4 py-3.5 font-medium">Kategori</th>
                      <th className="px-4 py-3.5 font-medium">Harga</th>
                      <th className="px-4 py-3.5 font-medium">Status</th>
                      <th className="px-4 py-3.5 font-medium">Tanggal</th>
                      <th className="px-6 py-3.5 text-right font-medium">Aksi</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-brand-beige/40">
                    {filteredProducts.map((product) => (
                      <tr key={product.id} className="hover:bg-brand-cream/25">
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-3.5">
                            <div className="h-12 w-16 shrink-0 overflow-hidden rounded-lg bg-brand-cream">
                              <OptimizedImage
                                src={product.main_image}
                                alt={product.name}
                              />
                            </div>
                            <div className="min-w-0">
                              <p className="truncate font-medium text-brand-charcoal">
                                {product.name}
                              </p>
                              <p className="truncate text-xs text-muted-foreground">
                                {product.material || product.slug}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-4">
                          <Badge variant="outline">{product.categoryName || '-'}</Badge>
                        </td>
                        <td className="px-4 py-4 font-medium text-brand-charcoal">
                          {formatRupiah(product.price)}
                        </td>
                        <td className="px-4 py-4">
                          <div className="flex items-center gap-2.5">
                            <Switch
                              checked={product.is_active}
                              onCheckedChange={(checked) =>
                                void handleToggleActive(product, checked)
                              }
                              aria-label={`Ubah status ${product.name}`}
                            />
                            <span className="text-xs text-muted-foreground">
                              {product.is_active ? 'Aktif' : 'Nonaktif'}
                            </span>
                          </div>
                        </td>
                        <td className="px-4 py-4 text-xs text-muted-foreground">
                          {formatDateID(product.created)}
                        </td>
                        <td className="px-6 py-4 text-right">
                          <div className="inline-flex items-center gap-1.5">
                            <Button
                              variant="ghost"
                              size="icon"
                              aria-label={`Edit ${product.name}`}
                              onClick={() => {
                                setEditingProduct(product);
                                setDialogOpen(true);
                              }}
                            >
                              <Edit2 className="h-4 w-4" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon"
                              aria-label={`Hapus ${product.name}`}
                              className="text-destructive hover:bg-destructive/10"
                              onClick={() => setDeleteTarget(product)}
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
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

      {/* Add / Edit Dialog */}
      <ProductFormDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        initialProduct={editingProduct}
        categories={categories}
        onSubmit={handleSaveProduct}
      />

      {/* Delete Confirmation */}
      <Dialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => {
          if (!open) setDeleteTarget(null);
        }}
      >
        <DialogHeader
          title="Hapus Produk"
          description="Tindakan ini akan menghapus produk secara permanen dari katalog."
          onClose={() => setDeleteTarget(null)}
        />
        <div className="space-y-5 p-6">
          <p className="text-sm text-brand-charcoal">
            Apakah Anda yakin ingin menghapus produk{' '}
            <strong>{deleteTarget?.name}</strong>?
          </p>
          <div className="flex justify-end gap-3">
            <Button variant="outline" onClick={() => setDeleteTarget(null)}>
              Batal
            </Button>
            <Button
              variant="destructive"
              disabled={isDeleting}
              onClick={handleConfirmDelete}
            >
              {isDeleting ? 'Menghapus...' : 'Ya, Hapus'}
            </Button>
          </div>
        </div>
      </Dialog>
    </>
  );
};
