import type { ButtonHTMLAttributes, ReactNode } from 'react';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'gold';
  size?: 'sm' | 'md' | 'lg';
  children: ReactNode;
}

export function Button({
  variant = 'primary',
  size = 'md',
  className = '',
  children,
  ...props
}: ButtonProps) {
  const base =
    'inline-flex items-center justify-center gap-2 rounded-lg font-semibold transition-colors duration-200 disabled:opacity-40 disabled:cursor-not-allowed';

  const variants = {
    primary: 'bg-[#163A34] text-[#F6F3EC] hover:bg-[#C25E44] hover:text-[#F6F3EC]',
    secondary: 'border border-[var(--line)] bg-[var(--surface)] text-[#163A34] hover:border-[#163A34]',
    outline: 'border border-[#163A34] bg-transparent text-[#163A34] hover:bg-[#163A34] hover:text-[#F6F3EC]',
    ghost: 'bg-transparent text-[#163A34] hover:bg-[var(--surface)]',
    gold: 'bg-[#C25E44] text-[#F6F3EC] hover:bg-[#AD4F37]',
  };

  const sizes = {
    sm: 'h-9 px-4 text-xs uppercase tracking-wider',
    md: 'h-11 px-6 text-xs uppercase tracking-wider',
    lg: 'h-12 px-7 text-sm uppercase tracking-wider',
  };

  return (
    <button className={`${base} ${variants[variant]} ${sizes[size]} ${className}`} {...props}>
      {children}
    </button>
  );
}
