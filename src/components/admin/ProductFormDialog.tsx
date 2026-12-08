import React, { useEffect, useState } from 'react';
import { ImagePlus, Trash2, Upload } from 'lucide-react';
import { Dialog, DialogHeader } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Textarea } from '@/components/ui/textarea';
import { slugify } from '@/lib/utils';
import { readFileAsDataUrl, validateImageFile } from '@/utils/fileReader';
import type { Category, Product, ProductFormInput } from '@/types';

interface ProductFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  initialProduct: Product | null;
  categories: Category[];
  onSubmit: (data: ProductFormInput, editingId?: string) => Promise<void>;
}

interface GalleryItemState {
  previewUrl: string;
  existingFileName?: string;
  file?: File;
}

const EMPTY_FORM: ProductFormInput = {
  name: '',
  slug: '',
  category: '',
  price: 0,
  description: '',
  material: '',
  dimensions: '',
  color: '',
  main_image: '',
  mainImageFile: null,
  removeMainImage: false,
  gallery: [],
  newGalleryFiles: [],
  removedGalleryFileNames: [],
  is_active: true,
  is_featured: false,
};

export const ProductFormDialog: React.FC<ProductFormDialogProps> = ({
  open,
  onOpenChange,
  initialProduct,
  categories,
  onSubmit,
}) => {
  const [form, setForm] = useState<ProductFormInput>(EMPTY_FORM);
  const [galleryItems, setGalleryItems] = useState<GalleryItemState[]>([]);
  const [removedFileNames, setRemovedFileNames] = useState<string[]>([]);
  const [slugTouched, setSlugTouched] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (!open) return;
    setError(null);
    setRemovedFileNames([]);

    if (initialProduct) {
      const existingNames = initialProduct.galleryFileNames || [];
      const existingItems: GalleryItemState[] = (initialProduct.gallery || []).map(
        (url, idx) => ({
          previewUrl: url,
          existingFileName: existingNames[idx],
        }),
      );
      setGalleryItems(existingItems);
      setForm({
        name: initialProduct.name,
        slug: initialProduct.slug,
        category: initialProduct.category,
        price: initialProduct.price,
        description: initialProduct.description,
        material: initialProduct.material,
        dimensions: initialProduct.dimensions,
        color: initialProduct.color,
        main_image: initialProduct.main_image,
        mainImageFile: null,
        removeMainImage: false,
        gallery: initialProduct.gallery || [],
        newGalleryFiles: [],
        removedGalleryFileNames: [],
        is_active: initialProduct.is_active,
        is_featured: Boolean(initialProduct.is_featured),
      });
      setSlugTouched(true);
    } else {
      setGalleryItems([]);
      setForm({
        ...EMPTY_FORM,
        category: categories[0]?.id || '',
      });
      setSlugTouched(false);
    }
  }, [open, initialProduct, categories]);

  const handleNameChange = (value: string) => {
    setForm((prev) => ({
      ...prev,
      name: value,
      slug: slugTouched ? prev.slug : slugify(value),
    }));
  };

  const handleMainImageChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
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
      main_image: dataUrl,
      mainImageFile: file,
      removeMainImage: false,
    }));
    setError(null);
  };

  const handleRemoveMainImage = () => {
    setForm((prev) => ({
      ...prev,
      main_image: '',
      mainImageFile: null,
      removeMainImage: true,
    }));
  };

  const handleGalleryUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;

    const added: GalleryItemState[] = [];
    for (const file of files) {
      const validationErr = validateImageFile(file);
      if (validationErr) {
        setError(validationErr);
        return;
      }
      const dataUrl = await readFileAsDataUrl(file);
      added.push({ previewUrl: dataUrl, file });
    }

    setGalleryItems((prev) => [...prev, ...added]);
    setError(null);
    e.target.value = '';
  };

  const removeGalleryImage = (index: number) => {
    const target = galleryItems[index];
    if (target?.existingFileName) {
      setRemovedFileNames((prev) => [...prev, target.existingFileName!]);
    }
    setGalleryItems((prev) => prev.filter((_, i) => i !== index));
  };

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!form.name.trim()) {
      setError('Nama produk wajib diisi.');
      return;
    }
    if (!form.category) {
      setError('Kategori produk wajib dipilih.');
      return;
    }
    if (!form.price || form.price <= 0) {
      setError('Harga produk harus lebih besar dari 0.');
      return;
    }
    if (!form.main_image && !form.mainImageFile) {
      setError('Foto utama produk wajib diunggah.');
      return;
    }

    const payload: ProductFormInput = {
      ...form,
      gallery: galleryItems.map((item) => item.previewUrl),
      newGalleryFiles: galleryItems
        .map((item) => item.file)
        .filter((f): f is File => Boolean(f)),
      removedGalleryFileNames: removedFileNames,
    };

    setIsSaving(true);
    try {
      await onSubmit(payload, initialProduct?.id);
      onOpenChange(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal menyimpan produk.');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogHeader
        title={initialProduct ? 'Edit Produk' : 'Tambah Produk Baru'}
        description="Lengkapi informasi produk, spesifikasi, dan foto katalog."
        onClose={() => onOpenChange(false)}
      />

      <form onSubmit={handleFormSubmit} className="space-y-5 p-6">
        {error && (
          <div className="rounded-xl border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive">
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="space-y-1.5 sm:col-span-2">
            <Label htmlFor="prod-name">Nama Produk *</Label>
            <Input
              id="prod-name"
              value={form.name}
              onChange={(e) => handleNameChange(e.target.value)}
              placeholder="Contoh: Sofa Nordik Ålesund 3-Seater"
              required
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="prod-slug">Slug URL</Label>
            <Input
              id="prod-slug"
              value={form.slug}
              onChange={(e) => {
                setSlugTouched(true);
                setForm((prev) => ({ ...prev, slug: slugify(e.target.value) }));
              }}
              placeholder="sofa-nordik-alesund"
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="prod-category">Kategori *</Label>
            <Select
              id="prod-category"
              value={form.category}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, category: e.target.value }))
              }
            >
              <option value="">Pilih Kategori</option>
              {categories.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.name}
                </option>
              ))}
            </Select>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="prod-price">Harga (IDR) *</Label>
            <Input
              id="prod-price"
              type="number"
              min={0}
              step={10000}
              value={form.price || ''}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, price: Number(e.target.value) }))
              }
              placeholder="12500000"
              required
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="prod-color">Warna / Varian</Label>
            <Input
              id="prod-color"
              value={form.color}
              onChange={(e) => setForm((prev) => ({ ...prev, color: e.target.value }))}
              placeholder="Oatmeal Cream / Natural Oak"
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="prod-material">Material</Label>
            <Input
              id="prod-material"
              value={form.material}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, material: e.target.value }))
              }
              placeholder="Kayu Oak Solid & Kain Bouclé"
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="prod-dimensions">Dimensi</Label>
            <Input
              id="prod-dimensions"
              value={form.dimensions}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, dimensions: e.target.value }))
              }
              placeholder="218 x 92 x 78 cm"
            />
          </div>

          <div className="space-y-1.5 sm:col-span-2">
            <Label htmlFor="prod-desc">Deskripsi Lengkap</Label>
            <Textarea
              id="prod-desc"
              value={form.description}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, description: e.target.value }))
              }
              placeholder="Jelaskan desain, keunggulan material, dan karakter ruang produk ini..."
              rows={4}
            />
          </div>
        </div>

        {/* Main Image Upload & Preview */}
        <div className="space-y-2.5 rounded-2xl border border-brand-beige/60 bg-brand-cream/40 p-4">
          <Label>Foto Utama Produk *</Label>
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
            {form.main_image ? (
              <div className="relative h-28 w-36 shrink-0 overflow-hidden rounded-xl border border-brand-beige bg-white">
                <img
                  src={form.main_image}
                  alt="Preview foto utama"
                  className="h-full w-full object-cover"
                />
                <button
                  type="button"
                  onClick={handleRemoveMainImage}
                  aria-label="Hapus foto utama"
                  className="absolute right-1.5 top-1.5 rounded-md bg-brand-charcoal/80 p-1 text-white hover:bg-destructive"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            ) : (
              <div className="flex h-28 w-36 shrink-0 items-center justify-center rounded-xl border border-dashed border-brand-beige bg-white text-muted-foreground">
                <ImagePlus className="h-6 w-6 opacity-50" />
              </div>
            )}

            <div className="space-y-2">
              <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-brand-beige bg-white px-4 py-2 text-xs font-medium text-brand-charcoal hover:bg-brand-cream transition-colors">
                <Upload className="h-4 w-4 text-brand-brown" />
                <span>Pilih Foto Utama</span>
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/avif"
                  onChange={handleMainImageChange}
                  className="sr-only"
                />
              </label>
              <p className="text-xs text-muted-foreground">
                Format JPG, PNG, WebP. Disarankan rasio 4:3 maksimal 5 MB.
              </p>
            </div>
          </div>
        </div>

        {/* Gallery Upload & Preview */}
        <div className="space-y-3 rounded-2xl border border-brand-beige/60 bg-brand-cream/40 p-4">
          <div className="flex items-center justify-between">
            <Label>Galeri Foto Tambahan</Label>
            <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-brand-beige bg-white px-3 py-1.5 text-xs font-medium text-brand-charcoal hover:bg-brand-cream transition-colors">
              <Upload className="h-3.5 w-3.5 text-brand-brown" />
              <span>Tambah Foto</span>
              <input
                type="file"
                multiple
                accept="image/jpeg,image/png,image/webp,image/avif"
                onChange={handleGalleryUpload}
                className="sr-only"
              />
            </label>
          </div>

          {galleryItems.length > 0 ? (
            <div className="grid grid-cols-3 gap-3 sm:grid-cols-5">
              {galleryItems.map((item, idx) => (
                <div
                  key={`${idx}-${item.previewUrl.slice(0, 24)}`}
                  className="relative aspect-square overflow-hidden rounded-xl border border-brand-beige bg-white"
                >
                  <img
                    src={item.previewUrl}
                    alt={`Galeri ${idx + 1}`}
                    className="h-full w-full object-cover"
                  />
                  <button
                    type="button"
                    onClick={() => removeGalleryImage(idx)}
                    aria-label={`Hapus foto galeri ${idx + 1}`}
                    className="absolute right-1 top-1 rounded-md bg-brand-charcoal/80 p-1 text-white hover:bg-destructive"
                  >
                    <Trash2 className="h-3 w-3" />
                  </button>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-xs text-muted-foreground">
              Belum ada foto galeri tambahan.
            </p>
          )}
        </div>

        {/* Status Switches */}
        <div className="grid grid-cols-1 gap-4 rounded-2xl border border-brand-beige/60 bg-white p-4 sm:grid-cols-2">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-sm font-medium text-brand-charcoal">Status Aktif</p>
              <p className="text-xs text-muted-foreground">
                Tampilkan produk di katalog publik.
              </p>
            </div>
            <Switch
              checked={form.is_active}
              onCheckedChange={(checked) =>
                setForm((prev) => ({ ...prev, is_active: checked }))
              }
              aria-label="Status aktif produk"
            />
          </div>

          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-sm font-medium text-brand-charcoal">Produk Unggulan</p>
              <p className="text-xs text-muted-foreground">
                Sorot di halaman utama website.
              </p>
            </div>
            <Switch
              checked={Boolean(form.is_featured)}
              onCheckedChange={(checked) =>
                setForm((prev) => ({ ...prev, is_featured: checked }))
              }
              aria-label="Produk unggulan"
            />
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
              : initialProduct
                ? 'Simpan Perubahan'
                : 'Simpan Produk'}
          </Button>
        </div>
      </form>
    </Dialog>
  );
};
