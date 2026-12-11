import React, { useRef, useState } from 'react';
import { motion } from 'framer-motion';

interface MagneticButtonProps {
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

export const MagneticButton: React.FC<MagneticButtonProps> = ({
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
  const ref = useRef<HTMLDivElement>(null);
  const [offset, setOffset] = useState({ x: 0, y: 0 });

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (disabled || !ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const relX = (e.clientX - (rect.left + rect.width / 2)) * 0.22;
    const relY = (e.clientY - (rect.top + rect.height / 2)) * 0.28;
    setOffset({ x: relX, y: relY });
  };

  const handleMouseLeave = () => {
    setOffset({ x: 0, y: 0 });
  };

  const baseStyles =
    'group relative inline-flex items-center justify-center gap-2.5 rounded-full font-medium tracking-[-0.01em] transition-all duration-300 select-none disabled:opacity-45 disabled:cursor-not-allowed';

  const variantStyles: Record<NonNullable<MagneticButtonProps['variant']>, string> = {
    primary:
      'px-6 py-3 text-sm bg-gradient-to-r from-[#06B6D4] via-[#2563EB] to-[#8B5CF6] text-[#F8FAFC] shadow-[0_0_28px_-6px_rgba(6,182,212,0.55)] hover:shadow-[0_0_38px_-4px_rgba(6,182,212,0.75)] hover:brightness-110',
    secondary:
      'px-6 py-3 text-sm bg-[#0D111C]/90 text-[#F8FAFC] border border-white/15 hover:border-cyan-400/45 hover:bg-[#131929]',
    ghost:
      'px-4 py-2 text-xs text-slate-300 hover:text-white border border-white/10 hover:border-white/25 bg-white/[0.02]',
  };

  const combined = `${baseStyles} ${variantStyles[variant]} ${className}`;

  const content = (
    <motion.div
      ref={ref}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      animate={{ x: offset.x, y: offset.y }}
      transition={{ type: 'spring', stiffness: 320, damping: 22, mass: 0.5 }}
      className="inline-flex"
    >
      {href ? (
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
      ) : (
        <button
          type={type}
          onClick={onClick}
          disabled={disabled}
          aria-label={ariaLabel}
          className={combined}
        >
          {children}
        </button>
      )}
    </motion.div>
  );

  return content;
};
