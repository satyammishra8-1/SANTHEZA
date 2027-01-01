import type {ButtonHTMLAttributes, ReactNode} from 'react';

type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger' | 'light';
type ButtonSize = 'sm' | 'md' | 'lg';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  children: ReactNode;
}

const variantClasses: Record<ButtonVariant, string> = {
  primary:
    'bg-[#14533c] text-[#f4f1ea] hover:bg-[#0e3e2d] focus-visible:ring-[#14533c]',
  secondary:
    'bg-[#0e1a16] text-[#f4f1ea] hover:bg-[#1c2f28] focus-visible:ring-[#0e1a16]',
  outline:
    'border border-[#cfc9bc] bg-white text-[#101614] hover:border-[#101614]/40 hover:bg-[#f4f1ea] focus-visible:ring-[#14533c]',
  ghost:
    'bg-transparent text-[#515b57] hover:bg-[#e8e3d9] hover:text-[#101614] focus-visible:ring-[#14533c]',
  danger:
    'border border-red-200 bg-white text-red-700 hover:bg-red-50 focus-visible:ring-red-600',
  light:
    'bg-[#f4f1ea] text-[#0e1a16] hover:bg-white focus-visible:ring-[#f4f1ea]',
};

const sizeClasses: Record<ButtonSize, string> = {
  sm: 'min-h-[36px] px-3.5 py-1.5 text-xs gap-1.5',
  md: 'min-h-[42px] px-4.5 py-2 text-sm gap-2',
  lg: 'min-h-[48px] px-6 py-2.5 text-sm gap-2',
};

export function Button({
  variant = 'primary',
  size = 'md',
  className = '',
  type = 'button',
  children,
  ...rest
}: ButtonProps) {
  return (
    <button
      type={type}
      className={`inline-flex items-center justify-center rounded-md font-medium whitespace-nowrap shrink-0 transition-all duration-150 active:scale-[0.98] disabled:opacity-50 disabled:pointer-events-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-[#f4f1ea] cursor-pointer ${variantClasses[variant]} ${sizeClasses[size]} ${className}`}
      {...rest}
    >
      {children}
    </button>
  );
}
