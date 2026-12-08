import * as React from 'react';
import { X } from 'lucide-react';
import { cn } from '@/lib/utils';

interface DialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  children: React.ReactNode;
}

export const Dialog: React.FC<DialogProps> = ({ open, onOpenChange, children }) => {
  React.useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && open) {
        onOpenChange(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open, onOpenChange]);

  React.useEffect(() => {
    if (open) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [open]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
    >
      <div
        className="fixed inset-0 bg-brand-charcoal/45 backdrop-blur-xs transition-opacity"
        onClick={() => onOpenChange(false)}
      />
      <div className="relative z-10 w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl border border-brand-beige/50 bg-brand-offwhite shadow-xl">
        {children}
      </div>
    </div>
  );
};

export const DialogHeader: React.FC<{
  title: string;
  description?: string;
  onClose?: () => void;
  className?: string;
}> = ({ title, description, onClose, className }) => (
  <div
    className={cn(
      'sticky top-0 z-10 flex items-start justify-between gap-4 border-b border-brand-beige/40 bg-brand-offwhite/95 px-6 py-4 backdrop-blur-sm',
      className,
    )}
  >
    <div>
      <h2 className="text-lg font-semibold text-brand-charcoal">{title}</h2>
      {description && <p className="mt-1 text-sm text-muted-foreground">{description}</p>}
    </div>
    {onClose && (
      <button
        type="button"
        onClick={onClose}
        aria-label="Tutup dialog"
        className="rounded-lg p-1.5 text-muted-foreground hover:bg-brand-cream hover:text-brand-charcoal transition-colors"
      >
        <X className="h-5 w-5" />
      </button>
    )}
  </div>
);
