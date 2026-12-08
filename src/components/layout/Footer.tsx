import React from 'react';
import { Link } from 'react-router-dom';
import { Armchair, Instagram, Mail, MapPin, Phone } from 'lucide-react';
import { useSettings } from '@/hooks/useSettings';
import { buildWhatsAppUrl } from '@/lib/utils';

export const Footer: React.FC = () => {
  const { settings } = useSettings();
  const whatsappUrl = buildWhatsAppUrl(settings.whatsapp);

  return (
    <footer className="border-t border-brand-charcoal/[0.06] bg-brand-cream/55 text-brand-charcoal">
      <div className="container py-12 md:py-16">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-12">
          {/* Brand */}
          <div className="space-y-3.5 md:col-span-5">
            <Link to="/" className="inline-flex items-center gap-2.5">
              {settings.logo ? (
                <img
                  src={settings.logo}
                  alt={settings.site_name}
                  className="h-8 w-8 rounded-lg object-cover ring-1 ring-brand-charcoal/10"
                />
              ) : (
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-charcoal text-brand-offwhite">
                  <Armchair className="h-4 w-4" />
                </div>
              )}
              <span className="text-base font-semibold tracking-tight">
                {settings.site_name}
              </span>
            </Link>
            <p className="max-w-sm text-sm leading-relaxed text-muted-foreground">
              {settings.description}
            </p>
          </div>

          {/* Navigation */}
          <div className="space-y-3 md:col-span-3">
            <h4 className="text-[11px] font-semibold uppercase tracking-[0.16em] text-brand-brown">
              Menu
            </h4>
            <ul className="space-y-2 text-sm">
              <li>
                <Link to="/" className="text-brand-charcoal/75 transition-colors hover:text-brand-charcoal">
                  Home
                </Link>
              </li>
              <li>
                <Link to="/katalog" className="text-brand-charcoal/75 transition-colors hover:text-brand-charcoal">
                  Katalog Produk
                </Link>
              </li>
              <li>
                <Link to="/kategori" className="text-brand-charcoal/75 transition-colors hover:text-brand-charcoal">
                  Kategori
                </Link>
              </li>
              <li>
                <Link to="/tentang" className="text-brand-charcoal/75 transition-colors hover:text-brand-charcoal">
                  Tentang Kami
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact */}
          <div className="space-y-3 md:col-span-4">
            <h4 className="text-[11px] font-semibold uppercase tracking-[0.16em] text-brand-brown">
              Kontak
            </h4>
            <ul className="space-y-2.5 text-sm text-brand-charcoal/80">
              {settings.address && (
                <li className="flex items-start gap-2.5">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-brand-brown" />
                  <span>{settings.address}</span>
                </li>
              )}
              {settings.email && (
                <li className="flex items-center gap-2.5">
                  <Mail className="h-4 w-4 shrink-0 text-brand-brown" />
                  <a
                    href={`mailto:${settings.email}`}
                    className="transition-colors hover:text-brand-charcoal"
                  >
                    {settings.email}
                  </a>
                </li>
              )}
              {settings.whatsapp && (
                <li className="flex items-center gap-2.5">
                  <Phone className="h-4 w-4 shrink-0 text-brand-brown" />
                  {whatsappUrl ? (
                    <a
                      href={whatsappUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="transition-colors hover:text-brand-charcoal"
                    >
                      +{settings.whatsapp.replace(/\D/g, '')}
                    </a>
                  ) : (
                    <span>{settings.whatsapp}</span>
                  )}
                </li>
              )}
              {settings.instagram && (
                <li className="flex items-center gap-2.5">
                  <Instagram className="h-4 w-4 shrink-0 text-brand-brown" />
                  <span>{settings.instagram}</span>
                </li>
              )}
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-4 border-t border-brand-charcoal/[0.06] pt-6 text-xs text-muted-foreground sm:flex-row">
          <p>
            © {new Date().getFullYear()} {settings.site_name}
          </p>
          <Link
            to="/admin"
            className="text-muted-foreground/75 transition-colors hover:text-brand-charcoal"
          >
            Admin
          </Link>
        </div>
      </div>
    </footer>
  );
};
