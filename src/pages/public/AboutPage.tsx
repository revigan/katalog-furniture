import React from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Clock,
  Instagram,
  Mail,
  MapPin,
  MessageCircle,
} from 'lucide-react';
import { SeoHead } from '@/components/common/SeoHead';
import { Button } from '@/components/ui/button';
import { HERO_IMAGE } from '@/data/mockData';
import { useSettings } from '@/hooks/useSettings';
import { buildWhatsAppUrl } from '@/lib/utils';

export const AboutPage: React.FC = () => {
  const { settings } = useSettings();
  const whatsappUrl = buildWhatsAppUrl(settings.whatsapp);

  return (
    <>
      <SeoHead
        title={`Tentang Kami — ${settings.site_name}`}
        description={`Kenali filosofi desain, tujuan katalog, dan informasi kontak resmi ${settings.site_name}.`}
      />

      <section className="container pt-10 pb-8 md:pt-14">
        <div className="border-b border-brand-charcoal/[0.06] pb-8">
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-brand-brown">
            Tentang Kami
          </p>
          <h1 className="mt-1.5 font-display text-3xl font-semibold text-brand-charcoal sm:text-4xl">
            {settings.site_name}
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground sm:text-base">
            {settings.description}
          </p>
        </div>
      </section>

      <section className="container pb-16">
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <div className="overflow-hidden rounded-3xl bg-brand-cream ring-1 ring-brand-charcoal/[0.06]">
              <img
                src={HERO_IMAGE}
                alt="Showroom Katalog Furniture bergaya Skandinavia"
                className="aspect-[4/3] w-full object-cover"
              />
            </div>
          </div>

          <div className="space-y-5 lg:col-span-6">
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-brand-brown">
              Filosofi Desain
            </p>
            <h2 className="font-display text-2xl font-semibold text-brand-charcoal sm:text-3xl">
              Informasi Transparan untuk Ruang yang Tepat
            </h2>
            <p className="text-sm leading-relaxed text-muted-foreground sm:text-base">
              {settings.site_name} hadir sebagai katalog digital independen yang memudahkan pemilik rumah dan desainer interior menelusuri material, dimensi, serta visual furnitur secara terstruktur.
            </p>
            <p className="text-sm leading-relaxed text-muted-foreground sm:text-base">
              Kami mengutamakan estetika Minimalist Scandinavian—garis bersih, palet warna hangat alami, dan ketahanan konstruksi untuk pemakaian jangka panjang.
            </p>

            <div className="flex flex-wrap gap-3 pt-2">
              <Link to="/katalog">
                <Button className="gap-2 rounded-xl">
                  Lihat Katalog
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
              {whatsappUrl && (
                <a href={whatsappUrl} target="_blank" rel="noreferrer">
                  <Button variant="outline" className="gap-2 rounded-xl">
                    <MessageCircle className="h-4 w-4" />
                    Hubungi via WhatsApp
                  </Button>
                </a>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Contact Information */}
      <section className="border-t border-brand-charcoal/[0.06] bg-brand-cream/40 py-14 md:py-20">
        <div className="container">
          <div className="mb-8">
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-brand-brown">
              Kontak
            </p>
            <h2 className="mt-1.5 font-display text-2xl font-semibold text-brand-charcoal">
              Informasi Kontak & Showroom
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-2xl bg-white p-6 ring-1 ring-brand-charcoal/[0.06]">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-cream text-brand-brown">
                <MapPin className="h-5 w-5" />
              </div>
              <h3 className="mt-4 text-sm font-semibold text-brand-charcoal">Alamat</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
                {settings.address || 'Belum dicantumkan'}
              </p>
            </div>

            <div className="rounded-2xl bg-white p-6 ring-1 ring-brand-charcoal/[0.06]">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-cream text-brand-brown">
                <MessageCircle className="h-5 w-5" />
              </div>
              <h3 className="mt-4 text-sm font-semibold text-brand-charcoal">WhatsApp</h3>
              <p className="mt-1.5 text-sm text-muted-foreground">
                {settings.whatsapp ? `+${settings.whatsapp.replace(/\D/g, '')}` : 'Belum dikonfigurasi'}
              </p>
            </div>

            <div className="rounded-2xl bg-white p-6 ring-1 ring-brand-charcoal/[0.06]">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-cream text-brand-brown">
                <Mail className="h-5 w-5" />
              </div>
              <h3 className="mt-4 text-sm font-semibold text-brand-charcoal">Email</h3>
              <p className="mt-1.5 text-sm text-muted-foreground">
                {settings.email || 'Belum dicantumkan'}
              </p>
            </div>

            <div className="rounded-2xl bg-white p-6 ring-1 ring-brand-charcoal/[0.06]">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-cream text-brand-brown">
                <Clock className="h-5 w-5" />
              </div>
              <h3 className="mt-4 text-sm font-semibold text-brand-charcoal">
                Jam Operasional
              </h3>
              <p className="mt-1.5 text-sm text-muted-foreground">
                Senin – Sabtu, 09.00 – 18.00 WIB
              </p>
              {settings.instagram && (
                <p className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-brand-brown">
                  <Instagram className="h-3.5 w-3.5" />
                  {settings.instagram}
                </p>
              )}
            </div>
          </div>
        </div>
      </section>
    </>
  );
};
