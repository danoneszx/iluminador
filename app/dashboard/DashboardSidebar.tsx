'use client';

import { useMemo } from 'react';

type Tab =
  | 'macros'
  | 'calculators'
  | 'design'
  | 'documentation'
  | 'plugins'
  | 'plan'
  | 'admin';

export type DashboardSidebarItem = { id: Tab; label: string; icon: string };

export default function DashboardSidebar({
  mobile,
  items,
  activeTab,
  onSelect,
  onCloseMobile,
  panelBg,
  panelBorder,
}: {
  mobile: boolean;
  items: DashboardSidebarItem[];
  activeTab: Tab;
  onSelect: (id: Tab) => void;
  onCloseMobile?: () => void;
  panelBg: string;
  panelBorder: string;
}) {
  const className = useMemo(() => {
    return mobile
      ? `rounded-2xl border ${panelBorder} ${panelBg} p-3 m-2 md:m-0 h-full md:h-auto w-full`
      : `rounded-2xl border ${panelBorder} ${panelBg} p-3`;
  }, [mobile, panelBorder, panelBg]);

  return (
    <div className={className}>
      <div className="flex items-center justify-between gap-3 px-2 pb-3">
        <div className="text-[11px] font-black text-white/60 tracking-widest">MENU</div>
        {mobile && (
          <button
            type="button"
            onClick={onCloseMobile}
            className="md:hidden inline-flex items-center justify-center rounded-xl border border-white/10 bg-white/5 w-11 h-11"
            aria-label="Fechar menu"
          >
            <span className="text-sm font-black">✕</span>
          </button>
        )}
      </div>

      <div className="space-y-1 overflow-auto pr-1" style={{ maxHeight: mobile ? 'calc(100vh - 120px)' : undefined }}>
        {items.map((t) => {
          const isTabActive = activeTab === t.id;
          return (
            <button
              key={t.id}
              onClick={() => {
                onSelect(t.id);
                if (mobile) onCloseMobile?.();
              }}
              type="button"
              className={[
                'w-full flex items-center justify-between rounded-xl px-3 py-2 transition border',
                isTabActive
                  ? 'bg-white text-black border-white'
                  : 'bg-transparent border-transparent text-white/70 hover:text-white hover:border-white/15',
              ].join(' ')}
            >
              <div className="flex items-center gap-2 font-black">
                <span>{t.icon}</span>
                <span className="text-sm">{t.label}</span>
              </div>
              <span className="text-xs text-white/60">{isTabActive ? 'ON' : ' '}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

