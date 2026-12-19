import React, { useState } from 'react';
import { Database, ShieldCheck, SunMedium, Users } from 'lucide-react';

type SolarGridRoleTab = 'ADMIN' | 'PROSUMER' | 'CONSUMER' | 'DBMS';

const ROLE_META: Record<
  SolarGridRoleTab,
  {
    subtitle: string;
    statusLabel: string;
    statusTone: string;
    leftLabel: string;
    leftItems: string[];
    rightLabel: string;
    rightItems: string[];
    footerNote: string;
  }
> = {
  ADMIN: {
    subtitle: 'Role View · Grid Governance',
    statusLabel: 'RBAC · ADMIN',
    statusTone: 'text-[#C5A46D] border-[#C5A46D]',
    leftLabel: 'Registry & Accounts',
    leftItems: ['Households Directory', 'Smart Meters Binding', 'User Account Control'],
    rightLabel: 'Operations & Ledgers',
    rightItems: ['Microgrid Monitoring', 'P2P Contracts Audit', 'Monthly Settlements & Analytics'],
    footerNote: 'Protected REST · HTTP-Only JWT + CSRF',
  },
  PROSUMER: {
    subtitle: 'Role View · Surplus Sharing',
    statusLabel: 'RBAC · PROSUMER',
    statusTone: 'text-[#C66B38] border-[#C66B38]',
    leftLabel: 'Energy Balance',
    leftItems: ['Solar Generation Log', 'Household Consumption', 'Surplus Energy Pool'],
    rightLabel: 'Peer Trading',
    rightItems: ['P2P Marketplace Listings', 'Active P2P Contracts', 'Monthly Settlements'],
    footerNote: 'Trigger-validated surplus contract allocation',
  },
  CONSUMER: {
    subtitle: 'Role View · Local Sourcing',
    statusLabel: 'RBAC · CONSUMER',
    statusTone: 'text-[#F5F1E8] border-[#F5F1E8]',
    leftLabel: 'Demand Tracking',
    leftItems: ['Household Consumption', 'Meter Reading History'],
    rightLabel: 'Marketplace Access',
    rightItems: ['Open Neighbor Offers', 'P2P Contracts View', 'Monthly Settlements'],
    footerNote: 'Scoped consumer visibility via Express middleware',
  },
  DBMS: {
    subtitle: 'MySQL · Relational Schema',
    statusLabel: '6 CORE TABLES',
    statusTone: 'text-[#C5A46D] border-[#C5A46D]',
    leftLabel: 'Core Entities',
    leftItems: ['Users · Households', 'Smart Meters · Energy Logs', 'P2P Contracts · Settlements'],
    rightLabel: 'Integrity Layer',
    rightItems: ['Primary & Foreign Keys', 'SQL CHECK Constraints', 'Database Triggers'],
    footerNote: 'ACID relational persistence · Engine-level checks',
  },
};

interface SolarGridPreviewProps {
  onOpenCaseStudy?: () => void;
}

export const SolarGridPreview: React.FC<SolarGridPreviewProps> = ({
  onOpenCaseStudy,
}) => {
  const [activeTab, setActiveTab] = useState<SolarGridRoleTab>('PROSUMER');
  const view = ROLE_META[activeTab];

  return (
    <div className="flex h-full flex-col justify-between border border-[rgba(245,241,232,0.12)] bg-[#111111] p-5 transition-colors duration-300 group-hover:border-[#C5A46D]/45 sm:p-6">
      {/* Header Ledger */}
      <div className="flex items-center justify-between gap-2 border-b border-[rgba(245,241,232,0.1)] pb-3">
        <div className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.16em] text-[#77736C]">
          <SunMedium size={13} className="text-[#C5A46D]" />
          <span>{view.subtitle}</span>
        </div>
        <span className={`border-b pb-0.5 font-mono text-[10px] ${view.statusTone}`}>
          {view.statusLabel}
        </span>
      </div>

      {/* Structural Architectural Dashboard Preview Frame (Screenshot Placeholder) */}
      <div className="my-5 overflow-hidden border border-[rgba(245,241,232,0.1)] bg-[#080808] p-4 transition-all duration-300 group-hover:border-[#C5A46D]/35">
        <div className="mb-3 flex items-center justify-between border-b border-[rgba(245,241,232,0.08)] pb-2 font-mono text-[10px] text-[#77736C]">
          <span className="text-[#F5F1E8]">SOLARGRID // Console Architecture</span>
          <span>UI Preview</span>
        </div>

        {/* Clean Microgrid Node Flow Diagram */}
        <svg
          viewBox="0 0 360 72"
          className="mb-4 h-16 w-full transition-transform duration-500 ease-out group-hover:scale-[1.02]"
          aria-hidden="true"
        >
          <line x1="56" y1="36" x2="152" y2="36" stroke="#C5A46D" strokeWidth="1.4" strokeDasharray="3 3" />
          <line x1="208" y1="36" x2="304" y2="36" stroke="#C66B38" strokeWidth="1.4" strokeDasharray="3 3" />
          <line x1="180" y1="16" x2="180" y2="56" stroke="rgba(245,241,232,0.22)" strokeWidth="1" />

          <rect x="16" y="18" width="44" height="36" rx="2" fill="#111111" stroke="#C5A46D" strokeOpacity="0.65" />
          <text x="38" y="39" textAnchor="middle" fill="#F5F1E8" fontSize="8" fontFamily="monospace">
            SOLAR
          </text>

          <rect x="148" y="14" width="64" height="44" rx="2" fill="#171717" stroke="#E6C98A" strokeOpacity="0.8" />
          <text x="180" y="34" textAnchor="middle" fill="#C5A46D" fontSize="7.5" fontFamily="monospace">
            P2P GRID
          </text>
          <text x="180" y="45" textAnchor="middle" fill="#A7A29A" fontSize="6.5" fontFamily="monospace">
            MySQL · API
          </text>

          <rect x="300" y="18" width="44" height="36" rx="2" fill="#111111" stroke="#C66B38" strokeOpacity="0.65" />
          <text x="322" y="39" textAnchor="middle" fill="#F5F1E8" fontSize="8" fontFamily="monospace">
            HOME
          </text>
        </svg>

        {/* Interactive Module Summary for Selected Role */}
        <div className="grid grid-cols-1 gap-3 border-t border-[rgba(245,241,232,0.08)] pt-3 sm:grid-cols-2">
          <div>
            <p className="mb-1.5 font-mono text-[10px] uppercase tracking-[0.12em] text-[#C5A46D]">
              {view.leftLabel}
            </p>
            <ul className="space-y-1">
              {view.leftItems.map((item) => (
                <li key={item} className="flex items-center gap-2 text-[11px] text-[#B8B3AA]">
                  <span className="h-1 w-1 shrink-0 bg-[#C5A46D]" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <p className="mb-1.5 font-mono text-[10px] uppercase tracking-[0.12em] text-[#C66B38]">
              {view.rightLabel}
            </p>
            <ul className="space-y-1">
              {view.rightItems.map((item) => (
                <li key={item} className="flex items-center gap-2 text-[11px] text-[#B8B3AA]">
                  <span className="h-1 w-1 shrink-0 bg-[#C66B38]" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-[rgba(245,241,232,0.08)] pt-2.5 font-mono text-[10px] text-[#77736C]">
          <span className="inline-flex items-center gap-1.5">
            <ShieldCheck size={11} className="text-[#C5A46D]" />
            <span>{view.footerNote}</span>
          </span>
          <span className="inline-flex items-center gap-1 text-[#A7A29A]">
            <Database size={11} className="text-[#C5A46D]" />
            <span>6 Tables</span>
          </span>
        </div>
      </div>

      {/* Role Switcher + Quick Inspect Trigger */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="SOLARGRID dashboard preview modes">
          {(['ADMIN', 'PROSUMER', 'CONSUMER', 'DBMS'] as SolarGridRoleTab[]).map((tab) => (
            <button
              key={tab}
              type="button"
              role="tab"
              aria-selected={activeTab === tab}
              onClick={() => setActiveTab(tab)}
              className={`border px-2.5 py-1 font-mono text-[10px] transition-colors ${
                activeTab === tab
                  ? 'border-[#C5A46D] bg-[#171717] text-[#F5F1E8]'
                  : 'border-[rgba(245,241,232,0.12)] text-[#77736C] hover:border-[rgba(245,241,232,0.28)] hover:text-[#F5F1E8]'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        {onOpenCaseStudy && (
          <button
            type="button"
            onClick={onOpenCaseStudy}
            className="inline-flex items-center gap-1 font-mono text-[10px] uppercase tracking-[0.12em] text-[#C5A46D] transition-colors hover:text-[#E6C98A]"
          >
            <Users size={11} />
            <span>Inspect Specs</span>
          </button>
        )}
      </div>
    </div>
  );
};
