import React from 'react';
import { FaGithub, FaLinkedinIn } from 'react-icons/fa';
import { SiLeetcode } from 'react-icons/si';
import { Mail } from 'lucide-react';
import { profileData, type SocialLinkItem } from '@/data/profile';

interface SocialLinksProps {
  compact?: boolean;
  showLabels?: boolean;
  className?: string;
}

const getSocialIcon = (id: SocialLinkItem['id'], size: number) => {
  switch (id) {
    case 'github':
      return <FaGithub size={size} aria-hidden="true" />;
    case 'linkedin':
      return <FaLinkedinIn size={size} aria-hidden="true" />;
    case 'leetcode':
      return <SiLeetcode size={size} aria-hidden="true" />;
    case 'email':
      return <Mail size={size} aria-hidden="true" />;
  }
};

export const SocialLinks: React.FC<SocialLinksProps> = ({
  compact = false,
  showLabels = false,
  className = '',
}) => {
  return (
    <div className={`flex flex-wrap items-center gap-2.5 ${className}`}>
      {profileData.socialLinks.map((link) => {
        const isEmail = link.id === 'email';
        return (
          <a
            key={link.id}
            href={link.href}
            target={isEmail ? undefined : '_blank'}
            rel={isEmail ? undefined : 'noopener noreferrer'}
            aria-label={link.label}
            title={`${link.label} (${link.handle})`}
            className={`group inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.03] text-slate-300 transition-all duration-300 hover:-translate-y-0.5 hover:border-cyan-400/45 hover:bg-cyan-500/10 hover:text-white ${
              compact ? 'h-9 w-9 justify-center' : 'px-3.5 py-2 text-xs'
            }`}
          >
            <span className="transition-transform duration-300 group-hover:scale-110">
              {getSocialIcon(link.id, compact ? 15 : 14)}
            </span>
            {showLabels && <span className="font-medium">{link.label}</span>}
          </a>
        );
      })}
    </div>
  );
};
