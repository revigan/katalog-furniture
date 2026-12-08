import React, { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { AlertCircle, Armchair, ArrowLeft, Lock, Mail } from 'lucide-react';
import { SeoHead } from '@/components/common/SeoHead';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useAuth } from '@/hooks/useAuth';
import { useSettings } from '@/hooks/useSettings';

export const AdminLoginPage: React.FC = () => {
  const { isAuthenticated, login } = useAuth();
  const { settings } = useSettings();
  const navigate = useNavigate();
  const location = useLocation();

  const fromPath =
    (location.state as { from?: string } | null)?.from || '/admin/dashboard';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (isAuthenticated) {
    return <Navigate to="/admin/dashboard" replace />;
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError('Masukkan alamat email yang valid.');
      return;
    }

    if (password.length < 6) {
      setError('Kata sandi minimal 6 karakter.');
      return;
    }

    setIsSubmitting(true);
    try {
      await login(email, password);
      navigate(fromPath, { replace: true });
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Gagal masuk ke dashboard admin.',
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <>
      <SeoHead
        title={`Login Admin — ${settings.site_name}`}
        description="Halaman masuk administrator Katalog Furniture."
      />

      <div className="flex min-h-screen flex-col justify-center bg-brand-cream/60 px-4 py-12">
        <div className="mx-auto w-full max-w-md space-y-6">
          <div className="text-center">
            <Link
              to="/"
              className="inline-flex items-center gap-2 text-xs font-medium text-brand-brown hover:text-brand-charcoal transition-colors"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Kembali ke Website
            </Link>
            <div className="mx-auto mt-5 flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-charcoal text-brand-offwhite shadow-sm">
              <Armchair className="h-6 w-6" />
            </div>
            <h1 className="mt-4 font-display text-3xl font-semibold text-brand-charcoal">
              Portal Administrator
            </h1>
            <p className="mt-1 text-sm text-muted-foreground">
              Masuk untuk mengelola katalog produk, kategori, dan pengaturan website.
            </p>
          </div>

          <Card className="border-brand-beige/60 shadow-soft">
            <CardHeader>
              <CardTitle>Masuk ke Dashboard</CardTitle>
              <CardDescription>
                Gunakan akun administrator yang terdaftar di PocketBase.
              </CardDescription>
            </CardHeader>

            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-4" noValidate>
                {error && (
                  <div
                    role="alert"
                    className="flex items-start gap-2.5 rounded-xl border border-destructive/30 bg-destructive/10 p-3.5 text-sm text-destructive"
                  >
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                    <span>{error}</span>
                  </div>
                )}

                <div className="space-y-1.5">
                  <Label htmlFor="admin-email">Email</Label>
                  <div className="relative">
                    <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                    <Input
                      id="admin-email"
                      type="email"
                      autoComplete="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="admin@domainanda.com"
                      className="pl-10"
                      required
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="admin-password">Kata Sandi</Label>
                  <div className="relative">
                    <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                    <Input
                      id="admin-password"
                      type="password"
                      autoComplete="current-password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="••••••••"
                      className="pl-10"
                      required
                    />
                  </div>
                </div>

                <Button
                  type="submit"
                  size="lg"
                  disabled={isSubmitting}
                  className="w-full rounded-xl"
                >
                  {isSubmitting ? 'Memverifikasi...' : 'Masuk'}
                </Button>
              </form>
            </CardContent>
          </Card>
        </div>
      </div>
    </>
  );
};
