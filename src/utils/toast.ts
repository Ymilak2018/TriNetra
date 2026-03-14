import { toast } from 'sonner';

export function showSuccess(message: string): void {
  toast.success(message, {
    style: {
      background: 'hsl(var(--card))',
      border: '1px solid hsl(var(--border))',
      color: 'hsl(var(--foreground))',
    },
  });
}

export function showError(message: string): void {
  toast.error(message, {
    style: {
      background: 'hsl(var(--card))',
      border: '1px solid hsl(var(--destructive))44',
      color: 'hsl(var(--foreground))',
    },
  });
}

export function showInfo(message: string): void {
  toast.info(message, {
    style: {
      background: 'hsl(var(--card))',
      border: '1px solid hsl(var(--border))',
      color: 'hsl(var(--foreground))',
    },
  });
}
