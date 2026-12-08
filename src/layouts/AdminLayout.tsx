import React, { useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  Armchair,
  ExternalLink,
  FolderTree,
  LayoutDashboard,
  LogOut,
  Menu,
  Package,
  Settings,
  X,
} from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { useSettings } from '@/hooks/useSettings';
import { cn } from '@/lib/utils';

const ADMIN_NAV = [
  { to: '/admin/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/admin/produk', label: 'Manajemen Produk', icon: Package },
  { to: '/admin/kategori', label: 'Manajemen Kategori', icon: FolderTree },
  { to: '/admin/pengaturan', label: 'Pengaturan Website', icon: Settings },
];

export const AdminLayout: React.FC = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { user, logout } = useAuth();
  const { settings } = useSettings();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/admin/login', { replace: true });
  };

  const sidebarContent = (
    <div className="flex h-full flex-col justify-between bg-brand-cream/70 p-5">
      <div className="space-y-8">
        {/* Brand */}
        <div className="flex items-center justify-between">
          <Link to="/admin/dashboard" className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-charcoal text-brand-offwhite">
              <Armchair className="h-5 w-5" />
            </div>
            <div>
              <p className="font-display text-xl font-semibold leading-none text-brand-charcoal">
                {settings.site_name}
              </p>
              <span className="text-[11px] font-medium uppercase tracking-[0.14em] text-brand-brown">
                Admin Panel
              </span>
            </div>
          </Link>
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            aria-label="Tutup sidebar"
            className="rounded-lg p-1.5 text-brand-charcoal/70 hover:bg-brand-beige/40 lg:hidden"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Navigation */}
        <nav aria-label="Menu Admin" className="space-y-1.5">
          {ADMIN_NAV.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={() => setSidebarOpen(false)}
                className={({ isActive }) =>
                  cn(
                    'flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-all',
                    isActive
                      ? 'bg-brand-charcoal text-brand-offwhite shadow-xs'
                      : 'text-brand-charcoal/75 hover:bg-brand-beige/40 hover:text-brand-charcoal',
                  )
                }
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>
      </div>

      <div className="space-y-2 border-t border-brand-beige/60 pt-4">
        <Link
          to="/"
          target="_blank"
          rel="noreferrer"
          className="flex items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-medium text-brand-charcoal/80 transition-colors hover:bg-brand-beige/40 hover:text-brand-charcoal"
        >
          <span>Lihat Website</span>
          <ExternalLink className="h-4 w-4" />
        </Link>
        <button
          type="button"
          onClick={handleLogout}
          className="flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium text-destructive transition-colors hover:bg-destructive/10"
        >
          <LogOut className="h-4 w-4" />
          <span>Keluar</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-brand-offwhite text-brand-charcoal">
      {/* Desktop Sidebar */}
      <aside className="hidden w-68 shrink-0 border-r border-brand-beige/60 lg:block">
        <div className="sticky top-0 h-screen">{sidebarContent}</div>
      </aside>

      {/* Mobile Sidebar Overlay */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-brand-charcoal/40 backdrop-blur-xs"
            onClick={() => setSidebarOpen(false)}
          />
          <aside className="relative z-10 w-72 max-w-[85vw] border-r border-brand-beige/60 bg-brand-offwhite shadow-xl">
            {sidebarContent}
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-brand-beige/50 bg-brand-offwhite/90 px-4 backdrop-blur-md sm:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Buka navigasi admin"
              className="rounded-lg border border-brand-beige/70 bg-white p-2 text-brand-charcoal lg:hidden"
            >
              <Menu className="h-4 w-4" />
            </button>
            <span className="text-xs font-medium uppercase tracking-[0.14em] text-muted-foreground">
              Workspace Pengelolaan Katalog
            </span>
          </div>

          <div className="flex items-center gap-3">
            <div className="text-right">
              <p className="text-sm font-semibold leading-none text-brand-charcoal">
                {user?.name || 'Administrator'}
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                {user?.email || 'admin@katalogfurniture.id'}
              </p>
            </div>
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-brand-beige/70 text-xs font-semibold text-brand-charcoal">
              {(user?.name || 'AD').slice(0, 2).toUpperCase()}
            </div>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
};
