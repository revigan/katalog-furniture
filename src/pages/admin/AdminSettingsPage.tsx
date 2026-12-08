import React, { useEffect, useState } from 'react';
import { Armchair, CheckCircle2, Trash2, Upload } from 'lucide-react';
import { SeoHead } from '@/components/common/SeoHead';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { useSettings } from '@/hooks/useSettings';
import { readFileAsDataUrl, validateImageFile } from '@/utils/fileReader';
import type { WebsiteSettingsInput } from '@/types';

export const AdminSettingsPage: React.FC = () => {
  const { settings, updateSettings } = useSettings();
  const [form, setForm] = useState<WebsiteSettingsInput>(settings);
  const [isSaving, setIsSaving] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setForm({
      ...settings,
      logoFile: null,
      removeLogo: false,
    });
  }, [settings]);

  const handleLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const validationErr = validateImageFile(file, 2);
    if (validationErr) {
      setError(validationErr);
      return;
    }
    const dataUrl = await readFileAsDataUrl(file);
    setForm((prev) => ({
      ...prev,
      logo: dataUrl,
      logoFile: file,
      removeLogo: false,
    }));
    setError(null);
  };

  const handleRemoveLogo = () => {
    setForm((prev) => ({
      ...prev,
      logo: '',
      logoFile: null,
      removeLogo: true,
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSavedNotice(false);

    if (!form.site_name?.trim()) {
      setError('Nama website wajib diisi.');
      return;
    }

    setIsSaving(true);
    try {
      await updateSettings(form);
      setSavedNotice(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal menyimpan pengaturan.');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <>
      <SeoHead title={`Pengaturan Website — ${settings.site_name}`} />

      <div className="mx-auto max-w-3xl space-y-6">
        <div>
          <h1 className="font-display text-3xl font-semibold text-brand-charcoal">
            Pengaturan Website
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Kelola identitas brand, informasi kontak WhatsApp, alamat, dan media sosial yang ditampilkan kepada pengunjung.
          </p>
        </div>

        <Card className="border-brand-beige/60">
          <CardHeader>
            <CardTitle>Identitas & Kontak</CardTitle>
            <CardDescription>
              Perubahan akan langsung tersimpan di PocketBase dan tampil pada navbar, footer, serta tombol WhatsApp produk.
            </CardDescription>
          </CardHeader>

          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-5">
              {error && (
                <div className="rounded-xl border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive">
                  {error}
                </div>
              )}

              {savedNotice && (
                <div className="flex items-center gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
                  <CheckCircle2 className="h-4 w-4 shrink-0" />
                  <span>Pengaturan website berhasil disimpan.</span>
                </div>
              )}

              {/* Logo Upload */}
              <div className="space-y-2 rounded-2xl border border-brand-beige/60 bg-brand-cream/40 p-4">
                <Label>Logo Website</Label>
                <div className="flex flex-wrap items-center gap-4">
                  {form.logo ? (
                    <div className="relative h-16 w-16 overflow-hidden rounded-xl border border-brand-beige bg-white">
                      <img
                        src={form.logo}
                        alt="Logo website"
                        className="h-full w-full object-cover"
                      />
                      <button
                        type="button"
                        onClick={handleRemoveLogo}
                        aria-label="Hapus logo"
                        className="absolute right-1 top-1 rounded bg-brand-charcoal/80 p-0.5 text-white hover:bg-destructive"
                      >
                        <Trash2 className="h-3 w-3" />
                      </button>
                    </div>
                  ) : (
                    <div className="flex h-16 w-16 items-center justify-center rounded-xl border border-dashed border-brand-beige bg-white text-brand-brown">
                      <Armchair className="h-7 w-7" />
                    </div>
                  )}

                  <div className="space-y-1.5">
                    <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-brand-beige bg-white px-4 py-2 text-xs font-medium text-brand-charcoal hover:bg-brand-cream transition-colors">
                      <Upload className="h-4 w-4 text-brand-brown" />
                      <span>Unggah Logo</span>
                      <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp,image/avif"
                        onChange={handleLogoUpload}
                        className="sr-only"
                      />
                    </label>
                    <p className="text-xs text-muted-foreground">
                      Opsional. Maksimal 2 MB. Jika kosong, ikon default digunakan.
                    </p>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="space-y-1.5 sm:col-span-2">
                  <Label htmlFor="set-name">Nama Website *</Label>
                  <Input
                    id="set-name"
                    value={form.site_name || ''}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, site_name: e.target.value }))
                    }
                    required
                  />
                </div>

                <div className="space-y-1.5 sm:col-span-2">
                  <Label htmlFor="set-desc">Deskripsi Website</Label>
                  <Textarea
                    id="set-desc"
                    value={form.description || ''}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, description: e.target.value }))
                    }
                    rows={3}
                  />
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="set-wa">Nomor WhatsApp</Label>
                  <Input
                    id="set-wa"
                    value={form.whatsapp || ''}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, whatsapp: e.target.value }))
                    }
                    placeholder="6281234567890"
                  />
                  <p className="text-xs text-muted-foreground">
                    Gunakan kode negara (contoh: 62812...). Kosongkan jika belum ingin mengaktifkan tombol WhatsApp.
                  </p>
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="set-email">Email Kontak</Label>
                  <Input
                    id="set-email"
                    type="email"
                    value={form.email || ''}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, email: e.target.value }))
                    }
                    placeholder="halo@katalogfurniture.id"
                  />
                </div>

                <div className="space-y-1.5 sm:col-span-2">
                  <Label htmlFor="set-address">Alamat Showroom / Kantor</Label>
                  <Input
                    id="set-address"
                    value={form.address || ''}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, address: e.target.value }))
                    }
                  />
                </div>

                <div className="space-y-1.5 sm:col-span-2">
                  <Label htmlFor="set-ig">Media Sosial (Instagram)</Label>
                  <Input
                    id="set-ig"
                    value={form.instagram || ''}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, instagram: e.target.value }))
                    }
                    placeholder="@katalogfurniture.id"
                  />
                </div>
              </div>

              <div className="flex justify-end border-t border-brand-beige/40 pt-4">
                <Button type="submit" disabled={isSaving} className="rounded-xl px-7">
                  {isSaving ? 'Menyimpan...' : 'Simpan Pengaturan'}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </>
  );
};
