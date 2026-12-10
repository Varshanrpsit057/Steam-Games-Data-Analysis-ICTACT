import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  BarChart3,
  BrainCircuit,
  ChevronLeft,
  ChevronRight,
  Database,
  Filter,
  Image as ImageIcon,
  Layers,
  Menu,
  Sigma,
  Sparkles,
  X,
} from 'lucide-react';
import type { SectionId } from '../types/analytics';

interface SidebarProps {
  activeSection: SectionId;
  onSelectSection: (id: SectionId) => void;
  collapsed: boolean;
  onToggleCollapse: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
  matchedCount: number;
  totalCount: number;
  computeMs: number;
  isFullDataReady: boolean;
}

const NAV_ITEMS: Array<{
  id: SectionId;
  label: string;
  subtitle: string;
  icon: typeof BarChart3;
}> = [
  { id: 'overview', label: 'BI Overview', subtitle: 'KPIs & Cross-Filters', icon: BarChart3 },
  { id: 'explorer', label: 'Catalog Explorer', subtitle: '145.8K Game Search', icon: Database },
  { id: 'cleaning', label: 'Data Cleaning', subtitle: 'Nulls, Dups & IQR', icon: Filter },
  { id: 'statistics', label: 'Statistical Lab', subtitle: 'Skew, Kurtosis & Norm', icon: Sigma },
  { id: 'visualizations', label: 'EDA Charts', subtitle: 'Matplotlib & Seaborn', icon: ImageIcon },
  { id: 'transformation', label: 'Transformations', subtitle: '38 Engineered Cols', icon: Layers },
  { id: 'insights', label: 'Industry Insights', subtitle: 'AI, Pricing & Genres', icon: Sparkles },
];

export function Sidebar({
  activeSection,
  onSelectSection,
  collapsed,
  onToggleCollapse,
  mobileOpen,
  onCloseMobile,
  matchedCount,
  totalCount,
  computeMs,
  isFullDataReady,
}: SidebarProps) {
  const reduceMotion = useReducedMotion();
  const pct = totalCount > 0 ? ((matchedCount / totalCount) * 100).toFixed(1) : '100.0';

  const renderSidebarBody = (isCollapsed: boolean) => (
    <div className="flex h-full flex-col bg-[#0d131f]/95 border-r border-slate-800/80 backdrop-blur-xl select-none">
      {/* Brand Header */}
      <div className="flex items-center justify-between px-4 py-4 border-b border-slate-800/80 min-h-[68px]">
        <div className="flex items-center gap-3 overflow-hidden">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#f2c811] to-amber-600 text-slate-950 font-black shadow-lg shadow-amber-500/20">
            <BrainCircuit className="h-5 w-5" />
          </div>
          <AnimatePresence initial={false}>
            {!isCollapsed && (
              <motion.div
                initial={{ opacity: 0, x: -6 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -6 }}
                transition={{ duration: 0.16 }}
                className="min-w-0"
              >
                <div className="text-sm font-bold tracking-tight text-white whitespace-nowrap">
                  SteamPulse BI
                </div>
                <div className="text-[11px] font-medium text-amber-400/90 whitespace-nowrap">
                  Power BI Analytics Suite
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <motion.button
          type="button"
          whileTap={reduceMotion ? undefined : { scale: 0.92 }}
          onClick={onToggleCollapse}
          className="hidden lg:flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-800 hover:text-white transition-colors cursor-pointer"
          aria-label="Toggle sidebar width"
        >
          {isCollapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
        </motion.button>

        <button
          type="button"
          onClick={onCloseMobile}
          className="lg:hidden flex h-7 w-7 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-800 hover:text-white cursor-pointer"
          aria-label="Close navigation menu"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* Navigation Links */}
      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1.5">
        {!isCollapsed && (
          <div className="px-3 pb-1.5 text-[10px] font-bold uppercase tracking-widest text-slate-500">
            Analytics Workspace
          </div>
        )}
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = activeSection === item.id;
          return (
            <motion.button
              key={item.id}
              type="button"
              whileHover={reduceMotion ? undefined : { x: isCollapsed ? 0 : 2 }}
              whileTap={reduceMotion ? undefined : { scale: 0.98 }}
              onClick={() => {
                onSelectSection(item.id);
                onCloseMobile();
              }}
              className={`group relative w-full flex items-center ${
                isCollapsed ? 'justify-center px-2' : 'gap-3 px-3'
              } rounded-xl py-2.5 text-left transition-colors duration-150 cursor-pointer ${
                active
                  ? 'text-white'
                  : 'text-slate-400 hover:bg-slate-800/55 hover:text-slate-100'
              }`}
              title={isCollapsed ? `${item.label} — ${item.subtitle}` : undefined}
            >
              {active && (
                <motion.div
                  layoutId="sidebarActivePill"
                  transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                  className="absolute inset-0 rounded-xl bg-gradient-to-r from-[#f2c811]/20 via-amber-500/10 to-transparent border border-[#f2c811]/40 shadow-sm"
                />
              )}
              <Icon
                className={`relative z-10 h-[18px] w-[18px] shrink-0 transition-transform duration-150 group-hover:scale-110 ${
                  active ? 'text-[#f2c811]' : 'text-slate-400 group-hover:text-slate-200'
                }`}
              />
              <AnimatePresence initial={false}>
                {!isCollapsed && (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.14 }}
                    className="relative z-10 min-w-0 overflow-hidden"
                  >
                    <div className="text-[13px] font-semibold leading-tight truncate">
                      {item.label}
                    </div>
                    <div className="text-[11px] text-slate-400 truncate mt-0.5">
                      {item.subtitle}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.button>
          );
        })}
      </nav>

      {/* Live Engine Status Footer */}
      <AnimatePresence initial={false}>
        {!isCollapsed && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.15 }}
            className="p-3 border-t border-slate-800/80"
          >
            <div className="rounded-xl bg-slate-900/90 border border-slate-800 p-3 space-y-2">
              <div className="flex items-center justify-between text-[11px]">
                <span className="text-slate-400 font-medium">Active Slice</span>
                <span className="inline-flex items-center gap-1.5 text-emerald-400 font-semibold">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                  {isFullDataReady ? 'Live Engine' : 'Summary'}
                </span>
              </div>
              <div className="font-mono-num text-sm font-bold text-white">
                {matchedCount.toLocaleString('en-US')}{' '}
                <span className="text-xs font-normal text-slate-400">
                  / {totalCount.toLocaleString('en-US')}
                </span>
              </div>
              <div className="h-1.5 w-full rounded-full bg-slate-800 overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-[#f2c811] to-sky-400 transition-all duration-300"
                  style={{ width: `${Math.max(2, Number(pct))}%` }}
                />
              </div>
              <div className="flex justify-between text-[10.5px] text-slate-400">
                <span>{pct}% of catalog</span>
                <span className="font-mono-num">{computeMs} ms</span>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );

  return (
    <>
      {/* Desktop Sticky Animated Sidebar (flows cleanly with flex-1 main content) */}
      <motion.aside
        initial={false}
        animate={{ width: collapsed ? 76 : 256 }}
        transition={
          reduceMotion
            ? { duration: 0 }
            : { duration: 0.24, ease: [0.22, 1, 0.36, 1] }
        }
        className="hidden lg:block shrink-0 sticky top-0 h-screen z-40 overflow-hidden"
      >
        {renderSidebarBody(collapsed)}
      </motion.aside>

      {/* Mobile Drawer Overlay */}
      <AnimatePresence>
        {mobileOpen && (
          <div className="lg:hidden fixed inset-0 z-50 flex">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/70 backdrop-blur-sm"
              onClick={onCloseMobile}
            />
            <motion.div
              initial={{ x: -260 }}
              animate={{ x: 0 }}
              exit={{ x: -260 }}
              transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
              className="relative z-10 w-[264px] h-full"
            >
              {renderSidebarBody(false)}
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}

export function MobileHeader({
  onOpenMobile,
  matchedCount,
}: {
  onOpenMobile: () => void;
  matchedCount: number;
}) {
  return (
    <header className="lg:hidden sticky top-0 z-30 flex items-center justify-between px-4 py-3 bg-[#0d131f]/95 border-b border-slate-800 backdrop-blur-md">
      <div className="flex items-center gap-2.5">
        <button
          type="button"
          onClick={onOpenMobile}
          className="p-1.5 rounded-lg bg-slate-800/80 text-slate-200 hover:bg-slate-700 cursor-pointer"
          aria-label="Open menu"
        >
          <Menu className="h-5 w-5" />
        </button>
        <span className="font-bold text-sm text-white">SteamPulse BI</span>
      </div>
      <span className="font-mono-num text-xs px-2.5 py-1 rounded-full bg-amber-500/15 text-amber-300 border border-amber-500/30">
        {matchedCount.toLocaleString('en-US')} titles
      </span>
    </header>
  );
}
