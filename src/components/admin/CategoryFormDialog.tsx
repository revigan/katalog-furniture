import React, { useEffect, useState } from 'react';
import { ImagePlus, Trash2, Upload } from 'lucide-react';
import { Dialog, DialogHeader } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { slugify } from '@/lib/utils';
import { readFileAsDataUrl, validateImageFile } from '@/utils/fileReader';
import type { Category, CategoryFormInput } from '@/types';

interface CategoryFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  initialCategory: Category | null;
  onSubmit: (data: CategoryFormInput, editingId?: string) => Promise<void>;
}

const EMPTY_CATEGORY: CategoryFormInput = {
  name: '',
  slug: '',
  description: '',
  image: '',
  imageFile: null,
  removeImage: false,
};

export const CategoryFormDialog: React.FC<CategoryFormDialogProps> = ({
  open,
  onOpenChange,
  initialCategory,
  onSubmit,
}) => {
  const [form, setForm] = useState<CategoryFormInput>(EMPTY_CATEGORY);
  const [slugTouched, setSlugTouched] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (!open) return;
    setError(null);
    if (initialCategory) {
      setForm({
        name: initialCategory.name,
        slug: initialCategory.slug,
        description: initialCategory.description,
        image: initialCategory.image,
        imageFile: null,
        removeImage: false,
      });
      setSlugTouched(true);
    } else {
      setForm(EMPTY_CATEGORY);
      setSlugTouched(false);
    }
  }, [open, initialCategory]);

  const handleNameChange = (value: string) => {
    setForm((prev) => ({
      ...prev,
      name: value,
      slug: slugTouched ? prev.slug : slugify(value),
    }));
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const validationErr = validateImageFile(file);
    if (validationErr) {
      setError(validationErr);
      return;
    }
    const dataUrl = await readFileAsDataUrl(file);
    setForm((prev) => ({
      ...prev,
      image: dataUrl,
      imageFile: file,
      removeImage: false,
    }));
    setError(null);
  };

  const handleRemoveImage = () => {
    setForm((prev) => ({
      ...prev,
      image: '',
      imageFile: null,
      removeImage: true,
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!form.name.trim()) {
      setError('Nama kategori wajib diisi.');
      return;
    }
    if (!form.image && !form.imageFile) {
      setError('Gambar kategori wajib diunggah.');
      return;
    }

    setIsSaving(true);
    try {
      await onSubmit(form, initialCategory?.id);
      onOpenChange(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal menyimpan kategori.');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogHeader
        title={initialCategory ? 'Edit Kategori' : 'Tambah Kategori Baru'}
        description="Atur nama, deskripsi singkat, dan foto sampul kategori."
        onClose={() => onOpenChange(false)}
      />

      <form onSubmit={handleSubmit} className="space-y-5 p-6">
        {error && (
          <div className="rounded-xl border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive">
            {error}
          </div>
        )}

        <div className="space-y-1.5">
          <Label htmlFor="cat-name">Nama Kategori *</Label>
          <Input
            id="cat-name"
            value={form.name}
            onChange={(e) => handleNameChange(e.target.value)}
            placeholder="Contoh: Sofa & Ruang Tamu"
            required
          />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="cat-slug">Slug URL</Label>
          <Input
            id="cat-slug"
            value={form.slug}
            onChange={(e) => {
              setSlugTouched(true);
              setForm((prev) => ({ ...prev, slug: slugify(e.target.value) }));
            }}
            placeholder="sofa-ruang-tamu"
          />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="cat-desc">Deskripsi Singkat</Label>
          <Textarea
            id="cat-desc"
            value={form.description}
            onChange={(e) =>
              setForm((prev) => ({ ...prev, description: e.target.value }))
            }
            placeholder="Jelaskan jenis produk dalam kategori ini..."
            rows={3}
          />
        </div>

        <div className="space-y-2.5 rounded-2xl border border-brand-beige/60 bg-brand-cream/40 p-4">
          <Label>Gambar Kategori *</Label>
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
            {form.image ? (
              <div className="relative h-24 w-32 shrink-0 overflow-hidden rounded-xl border border-brand-beige bg-white">
                <img
                  src={form.image}
                  alt="Preview kategori"
                  className="h-full w-full object-cover"
                />
                <button
                  type="button"
                  onClick={handleRemoveImage}
                  aria-label="Hapus gambar kategori"
                  className="absolute right-1.5 top-1.5 rounded-md bg-brand-charcoal/80 p-1 text-white hover:bg-destructive"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            ) : (
              <div className="flex h-24 w-32 shrink-0 items-center justify-center rounded-xl border border-dashed border-brand-beige bg-white text-muted-foreground">
                <ImagePlus className="h-6 w-6 opacity-50" />
              </div>
            )}

            <div className="space-y-2">
              <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-brand-beige bg-white px-4 py-2 text-xs font-medium text-brand-charcoal hover:bg-brand-cream transition-colors">
                <Upload className="h-4 w-4 text-brand-brown" />
                <span>Unggah Gambar</span>
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/avif"
                  onChange={handleImageUpload}
                  className="sr-only"
                />
              </label>
              <p className="text-xs text-muted-foreground">
                Format JPG, PNG, WebP maksimal 5 MB.
              </p>
            </div>
          </div>
        </div>

        <div className="flex items-center justify-end gap-3 border-t border-brand-beige/40 pt-4">
          <Button
            type="button"
            variant="outline"
            onClick={() => onOpenChange(false)}
          >
            Batal
          </Button>
          <Button type="submit" disabled={isSaving}>
            {isSaving
              ? 'Menyimpan...'
              : initialCategory
                ? 'Simpan Perubahan'
                : 'Simpan Kategori'}
          </Button>
        </div>
      </form>
    </Dialog>
  );
};
