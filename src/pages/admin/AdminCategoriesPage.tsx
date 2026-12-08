import React, { useCallback, useEffect, useState } from 'react';
import { AlertCircle, Edit2, Plus, Trash2 } from 'lucide-react';
import { SeoHead } from '@/components/common/SeoHead';
import { OptimizedImage } from '@/components/common/OptimizedImage';
import { EmptyState } from '@/components/common/EmptyState';
import { CategoryFormDialog } from '@/components/admin/CategoryFormDialog';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Dialog, DialogHeader } from '@/components/ui/dialog';
import { Skeleton } from '@/components/ui/skeleton';
import { categoryService } from '@/services/categoryService';
import { productService } from '@/services/productService';
import { useSettings } from '@/hooks/useSettings';
import type { Category, CategoryFormInput } from '@/types';

export const AdminCategoriesPage: React.FC = () => {
  const { settings } = useSettings();

  const [categories, setCategories] = useState<Category[]>([]);
  const [counts, setCounts] = useState<Record<string, number>>({});
  const [isLoading, setIsLoading] = useState(true);
  const [errorBanner, setErrorBanner] = useState<string | null>(null);

  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Category | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const loadData = useCallback(async () => {
    setIsLoading(true);
    try {
      const [cats, prods] = await Promise.all([
        categoryService.getAll(),
        productService.getAllAdmin(),
      ]);
      const countMap: Record<string, number> = {};
      for (const p of prods) {
        countMap[p.category] = (countMap[p.category] || 0) + 1;
      }
      setCategories(cats);
      setCounts(countMap);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const handleSaveCategory = async (
    data: CategoryFormInput,
    editingId?: string,
  ) => {
    setErrorBanner(null);
    if (editingId) {
      await categoryService.update(editingId, data);
    } else {
      await categoryService.create(data);
    }
    await loadData();
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setIsDeleting(true);
    setErrorBanner(null);
    try {
      await categoryService.remove(deleteTarget.id);
      setDeleteTarget(null);
      await loadData();
    } catch (err) {
      setDeleteTarget(null);
      setErrorBanner(
        err instanceof Error ? err.message : 'Gagal menghapus kategori.',
      );
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <>
      <SeoHead title={`Manajemen Kategori — ${settings.site_name}`} />

      <div className="space-y-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h1 className="font-display text-3xl font-semibold text-brand-charcoal">
              Manajemen Kategori
            </h1>
            <p className="mt-1 text-sm text-muted-foreground">
              Kelola pengelompokan kategori furniture dan foto sampulnya.
            </p>
          </div>
          <Button
            onClick={() => {
              setEditingCategory(null);
              setDialogOpen(true);
            }}
            className="gap-2 rounded-xl"
          >
            <Plus className="h-4 w-4" />
            Tambah Kategori
          </Button>
        </div>

        {errorBanner && (
          <div className="flex items-start gap-2.5 rounded-xl border border-destructive/30 bg-destructive/10 p-4 text-sm text-destructive">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{errorBanner}</span>
          </div>
        )}

        {isLoading ? (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <Skeleton key={i} className="h-64 w-full rounded-2xl" />
            ))}
          </div>
        ) : categories.length === 0 ? (
          <EmptyState
            title="Belum Ada Kategori"
            description="Tambahkan kategori pertama untuk mengelompokkan produk."
            actionLabel="Tambah Kategori"
            onAction={() => {
              setEditingCategory(null);
              setDialogOpen(true);
            }}
          />
        ) : (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {categories.map((category) => (
              <Card key={category.id} className="overflow-hidden border-brand-beige/60">
                <div className="aspect-[16/10] w-full overflow-hidden bg-brand-cream">
                  <OptimizedImage src={category.image} alt={category.name} />
                </div>
                <CardContent className="p-5">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h3 className="text-base font-semibold text-brand-charcoal">
                        {category.name}
                      </h3>
                      <p className="text-xs text-brand-brown">/{category.slug}</p>
                    </div>
                    <span className="rounded-full bg-brand-cream px-2.5 py-0.5 text-xs font-medium text-brand-charcoal">
                      {counts[category.id] || 0} produk
                    </span>
                  </div>

                  <p className="mt-2.5 line-clamp-2 text-sm text-muted-foreground">
                    {category.description || 'Tidak ada deskripsi.'}
                  </p>

                  <div className="mt-4 flex items-center justify-end gap-2 border-t border-brand-beige/40 pt-3">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        setEditingCategory(category);
                        setDialogOpen(true);
                      }}
                    >
                      <Edit2 className="h-3.5 w-3.5" />
                      Edit
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="text-destructive hover:bg-destructive/10"
                      onClick={() => setDeleteTarget(category)}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      Hapus
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>

      <CategoryFormDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        initialCategory={editingCategory}
        onSubmit={handleSaveCategory}
      />

      <Dialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => {
          if (!open) setDeleteTarget(null);
        }}
      >
        <DialogHeader
          title="Hapus Kategori"
          description="Pastikan kategori tidak sedang digunakan oleh produk aktif maupun nonaktif."
          onClose={() => setDeleteTarget(null)}
        />
        <div className="space-y-5 p-6">
          <p className="text-sm text-brand-charcoal">
            Apakah Anda yakin ingin menghapus kategori{' '}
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
