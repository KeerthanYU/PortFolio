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
    <div className={`flex flex-wrap items-center gap-x-6 gap-y-2.5 ${className}`}>
      {profileData.socialLinks.map((link) => {
        const isEmail = link.id === 'email';
        return (
          <a
            key={link.id}
            href={link.href}
            target={isEmail ? undefined : '_blank'}
            rel={isEmail ? undefined : 'noopener noreferrer'}
            aria-label={link.label}
            title={`${link.label} — ${link.handle}`}
            className="editorial-link-underline group py-1 text-[13px] font-medium text-[#A7A29A] transition-colors duration-200 hover:text-[#F5F1E8]"
          >
            <span className="text-[#A7A29A] transition-all duration-200 group-hover:scale-110 group-hover:text-[#C5A46D]">
              {getSocialIcon(link.id, compact ? 15 : 14)}
            </span>
            {(showLabels || !compact) && <span>{link.label}</span>}
          </a>
        );
      })}
    </div>
  );
};
