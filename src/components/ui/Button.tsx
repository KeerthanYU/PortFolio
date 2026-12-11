import React from 'react';

interface ButtonProps {
  children: React.ReactNode;
  variant?: 'primary' | 'secondary' | 'ghost';
  href?: string;
  target?: string;
  rel?: string;
  download?: string | boolean;
  onClick?: (e: React.MouseEvent<HTMLElement>) => void;
  type?: 'button' | 'submit' | 'reset';
  disabled?: boolean;
  className?: string;
  ariaLabel?: string;
}

export const MagneticButton: React.FC<ButtonProps> = ({
  children,
  variant = 'primary',
  href,
  target,
  rel,
  download,
  onClick,
  type = 'button',
  disabled = false,
  className = '',
  ariaLabel,
}) => {
  const baseStyles =
    'group inline-flex items-center justify-center gap-2.5 rounded-[4px] font-medium tracking-[-0.01em] transition-all duration-300 select-none hover:-translate-y-0.5 disabled:opacity-45 disabled:cursor-not-allowed disabled:hover:translate-y-0';

  const variantStyles: Record<NonNullable<ButtonProps['variant']>, string> = {
    primary:
      'px-6 py-3 text-sm bg-[#F5F1E8] text-[#080808] border border-transparent hover:bg-[#C66B38] hover:text-[#F5F1E8] hover:border-[#C5A46D]/60',
    secondary:
      'px-6 py-3 text-sm bg-transparent text-[#F5F1E8] border border-[rgba(245,241,232,0.22)] hover:border-[#C5A46D] hover:text-[#C5A46D]',
    ghost:
      'px-3.5 py-2 text-xs text-[#A7A29A] hover:text-[#F5F1E8] border border-[rgba(245,241,232,0.12)] hover:border-[#C5A46D]',
  };

  const combined = `${baseStyles} ${variantStyles[variant]} ${className}`;

  if (href) {
    return (
      <a
        href={href}
        target={target}
        rel={rel}
        download={download}
        onClick={onClick}
        aria-label={ariaLabel}
        className={combined}
      >
        {children}
      </a>
    );
  }

  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      aria-label={ariaLabel}
      className={combined}
    >
      {children}
    </button>
  );
};
