import React, { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { Armchair, Menu, X } from 'lucide-react';
import { useSettings } from '@/hooks/useSettings';
import { cn } from '@/lib/utils';

const NAV_LINKS = [
  { to: '/', label: 'Home' },
  { to: '/katalog', label: 'Katalog' },
  { to: '/kategori', label: 'Kategori' },
  { to: '/tentang', label: 'Tentang Kami' },
];

export const Navbar: React.FC = () => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { settings } = useSettings();

  return (
    <header className="sticky top-0 z-40 border-b border-brand-charcoal/[0.06] bg-brand-offwhite/85 backdrop-blur-md">
      <div className="container flex h-[72px] items-center justify-between">
        <Link
          to="/"
          className="group flex items-center gap-2.5 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-brown"
        >
          {settings.logo ? (
            <img
              src={settings.logo}
              alt={settings.site_name}
              className="h-8 w-8 rounded-lg object-cover ring-1 ring-brand-charcoal/10"
            />
          ) : (
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-charcoal text-brand-offwhite transition-colors group-hover:bg-brand-brown">
              <Armchair className="h-4 w-4" />
            </div>
          )}
          <span className="text-base font-semibold tracking-tight text-brand-charcoal sm:text-lg">
            {settings.site_name}
          </span>
        </Link>

        {/* Desktop Nav */}
        <nav aria-label="Navigasi utama" className="hidden items-center gap-7 md:flex">
          {NAV_LINKS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              className={({ isActive }) =>
                cn(
                  'relative py-1.5 text-sm font-medium transition-colors',
                  isActive
                    ? 'text-brand-charcoal after:absolute after:bottom-0 after:left-0 after:h-[1.5px] after:w-full after:bg-brand-brown'
                    : 'text-brand-charcoal/60 hover:text-brand-charcoal',
                )
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-label={mobileOpen ? 'Tutup menu' : 'Buka menu'}
          aria-expanded={mobileOpen}
          className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-brand-charcoal hover:bg-brand-cream md:hidden"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="border-t border-brand-charcoal/[0.06] bg-brand-offwhite px-6 py-4 md:hidden">
          <nav aria-label="Navigasi mobile" className="flex flex-col gap-1.5">
            {NAV_LINKS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  cn(
                    'rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors',
                    isActive
                      ? 'bg-brand-cream text-brand-charcoal'
                      : 'text-brand-charcoal/70 hover:bg-brand-cream/60',
                  )
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>
        </div>
      )}
    </header>
  );
};
