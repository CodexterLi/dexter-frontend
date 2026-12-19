'use client';

import { toast as sonnerToast, Toaster as SonnerToaster } from 'sonner';
import { CheckCircle, AlertCircle, Info, AlertTriangle, X } from 'lucide-react';
import { cn } from '@/lib/utils';

type ToastVariant = 'default' | 'success' | 'error' | 'warning';
type ToastPosition = 'top-left' | 'top-center' | 'top-right' | 'bottom-left' | 'bottom-center' | 'bottom-right';

interface ToastOptions {
  title?: string;
  message: string;
  variant?: ToastVariant;
  duration?: number;
  position?: ToastPosition;
  action?: {
    label: string;
    onClick: () => void;
  };
}

const variantStyles: Record<ToastVariant, string> = {
  default: 'bg-white border-slate-200',
  success: 'bg-green-50 border-green-300',
  error: 'bg-red-50 border-red-300',
  warning: 'bg-amber-50 border-amber-300',
};

const variantColors: Record<ToastVariant, string> = {
  default: 'text-slate-600',
  success: 'text-green-600',
  error: 'text-red-600',
  warning: 'text-amber-600',
};

const variantIcons: Record<ToastVariant, React.ComponentType<{ className?: string }>> = {
  default: Info,
  success: CheckCircle,
  error: AlertCircle,
  warning: AlertTriangle,
};

/**
 * Show a toast notification
 */
export function toast(options: ToastOptions) {
  const { 
    title, 
    message, 
    variant = 'default', 
    duration = 4000, 
    position = 'top-center',
    action 
  } = options;

  const Icon = variantIcons[variant];

  return sonnerToast.custom(
    (id) => (
      <div
        className={cn(
          'flex items-start gap-3 w-full max-w-sm p-4 rounded-xl border-2 shadow-2xl',
          variantStyles[variant]
        )}
      >
        <Icon className={cn('h-5 w-5 shrink-0 mt-0.5', variantColors[variant])} />
        
        <div className="flex-1 min-w-0">
          {title && (
            <p className={cn('text-sm font-bold', variantColors[variant])}>
              {title}
            </p>
          )}
          <p className={cn('text-sm font-medium', variantColors[variant])}>{message}</p>
          
          {action && (
            <button
              onClick={() => {
                action.onClick();
                sonnerToast.dismiss(id);
              }}
              className={cn('mt-2 text-sm font-medium hover:underline', variantColors[variant])}
            >
              {action.label}
            </button>
          )}
        </div>

        <button
          onClick={() => sonnerToast.dismiss(id)}
          className="shrink-0 p-1 rounded-full hover:bg-black/10 transition-colors"
          aria-label="Close"
        >
          <X className={cn('h-4 w-4', variantColors[variant])} />
        </button>
      </div>
    ),
    { duration, position }
  );
}

// Shorthand methods
toast.success = (message: string, options?: Omit<ToastOptions, 'message' | 'variant'>) =>
  toast({ message, variant: 'success', ...options });

toast.error = (message: string, options?: Omit<ToastOptions, 'message' | 'variant'>) =>
  toast({ message, variant: 'error', ...options });

toast.warning = (message: string, options?: Omit<ToastOptions, 'message' | 'variant'>) =>
  toast({ message, variant: 'warning', ...options });

toast.info = (message: string, options?: Omit<ToastOptions, 'message' | 'variant'>) =>
  toast({ message, variant: 'default', ...options });

interface ToasterProps {
  position?: ToastPosition;
}

/**
 * Toaster container component
 * Must be rendered once in the layout
 */
export function Toaster({ position = 'top-center' }: ToasterProps) {
  return (
    <SonnerToaster
      position={position}
      toastOptions={{
        unstyled: true,
        className: 'w-full',
      }}
      style={{
        zIndex: 99999,
      }}
    />
  );
}
