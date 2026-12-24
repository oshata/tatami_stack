import React, { useEffect, useRef, useState } from 'react';
import {
  BarChart3,
  Bookmark,
  ChevronDown,
  ChevronRight,
  Compass,
  Gauge,
  GraduationCap,
  HardDriveDownload,
  Maximize2,
  Minimize2,
  Palette,
  Pin,
  Search,
  X,
} from 'lucide-react';
import { AppTheme, Phase, SpeechRate } from '../types';
import {
  getActiveNavSectionForView,
  getBreadcrumbForView,
  getGroupedSwitcherStudios,
  getStudioById,
  NavSection,
  STUDIO_CATALOG,
} from '../utils/navigation';
import {
  getStudioAccentClasses,
  getStudioIcon,
  StudioIconComponent,
  TatamiStudiosIcon,
} from './studioIcons';
import { PWAInstallButton } from './PWAInstallButton';

interface AppShellProps {
  viewMode: string;
  currentPhase: Phase | null;
  customSessionTitle?: string | null;
  dueSrsCount: number;
  starredCount: number;
  speechRate: SpeechRate;
  theme: AppTheme;
  zenMode: boolean;
  pinnedStudios: string[];
  onNavigateSection: (section: NavSection) => void;
  onOpenStudio: (studioId: string) => void;
  onTogglePinStudio?: (studioId: string) => void;
  onOpenInsights: () => void;
  onOpenAudioSettings: () => void;
  onOpenBackup: () => void;
  onOpenGlobalSearch: () => void;
  onChangeTheme: (theme: AppTheme) => void;
  onToggleZenMode: () => void;
  children: React.ReactNode;
}

const THEME_OPTIONS: Array<{
  id: AppTheme;
  label: string;
  swatch: string;
  ring: string;
}> = [
  { id: 'obsidian', label: 'Obsidian', swatch: '#1D1918', ring: '#FF3366' },
  { id: 'washi', label: 'Washi Light', swatch: '#F4EFE6', ring: '#C81E4B' },
  { id: 'matcha', label: 'Matcha', swatch: '#131B17', ring: '#34D399' },
  { id: 'indigo', label: 'Indigo', swatch: '#111524', ring: '#7C9BFF' },
];

const NAV_ITEMS: Array<{
  id: NavSection;
  label: string;
  icon: typeof Compass | StudioIconComponent;
}> = [
  { id: 'today', label: 'Today', icon: Compass },
  { id: 'learn', label: 'Learn', icon: GraduationCap },
  { id: 'practice', label: 'Practice', icon: TatamiStudiosIcon },
  { id: 'library', label: 'Library', icon: Bookmark },
];

export default function AppShell({
  viewMode,
  currentPhase,
  customSessionTitle,
  dueSrsCount,
  starredCount,
  speechRate,
  theme,
  zenMode,
  pinnedStudios,
  onNavigateSection,
  onOpenStudio,
  onTogglePinStudio,
  onOpenInsights,
  onOpenAudioSettings,
  onOpenBackup,
  onOpenGlobalSearch,
  onChangeTheme,
  onToggleZenMode,
  children,
}: AppShellProps) {
  const [switcherOpen, setSwitcherOpen] = useState(false);
  const switcherRef = useRef<HTMLDivElement>(null);

  const cycleTheme = () => {
    const idx = THEME_OPTIONS.findIndex((t) => t.id === theme);
    const next = THEME_OPTIONS[(idx + 1) % THEME_OPTIONS.length];
    onChangeTheme(next.id);
  };

  const activeSection = getActiveNavSectionForView(viewMode);
  const breadcrumb = getBreadcrumbForView(viewMode, currentPhase, customSessionTitle);

  useEffect(() => {
    if (!switcherOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setSwitcherOpen(false);
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [switcherOpen]);

  const pinnedItems = pinnedStudios
    .map((id) => getStudioById(id))
    .filter((s): s is NonNullable<typeof s> => Boolean(s));

  const sectionForBreadcrumb: NavSection =
    breadcrumb.section === 'Today'
      ? 'today'
      : breadcrumb.section === 'Learn'
        ? 'learn'
        : breadcrumb.section === 'Library'
          ? 'library'
          : 'practice';

  return (
    <div className="min-h-screen bg-[#1D1918] text-[#E2DFD8] font-sans selection:bg-[#FF3366]/30 selection:text-[#FF3366] flex">
      {/* Desktop Left Sidebar (hidden in Zen Focus Mode) */}
      {!zenMode && (
        <aside
          aria-label="Primary navigation"
          data-testid="desktop-sidebar"
          className="hidden md:flex md:flex-col w-60 shrink-0 bg-[#131417] border-r border-[#2A2B31] sticky top-0 h-screen overflow-y-auto no-print"
        >
        {/* Brand Header */}
        <button
          type="button"
          onClick={() => onNavigateSection('today')}
          className="px-4 py-4 flex items-center gap-2.5 border-b border-[#2A2B31] text-left hover:bg-[#1A1C21] transition-colors shrink-0"
        >
          <span
            aria-hidden="true"
            className="font-jp text-xl font-black text-[#FF3366] leading-none"
          >
            畳
          </span>
          <div className="min-w-0">
            <div className="text-sm font-extrabold tracking-tight text-[#E2DFD8] leading-tight">
              TATAMI <span className="text-[#FF3366]">STACK</span>
            </div>
            <div className="text-[11px] text-[#9A948F] leading-tight">Japanese Studio</div>
          </div>
        </button>

        {/* Primary 4 Workspaces */}
        <nav className="p-3 space-y-1">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeSection === item.id;
            const badgeValue =
              item.id === 'today' && dueSrsCount > 0
                ? dueSrsCount
                : item.id === 'library' && starredCount > 0
                  ? starredCount
                  : null;

            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigateSection(item.id)}
                aria-current={isActive ? 'page' : undefined}
                data-testid={`nav-${item.id}`}
                className={`w-full flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl text-sm font-bold transition-colors whitespace-nowrap ${
                  isActive
                    ? 'bg-[#212438] text-[#E2DFD8] border border-[#6482FF]/50'
                    : 'text-[#9A948F] hover:text-[#E2DFD8] hover:bg-[#1A1C21] border border-transparent'
                }`}
              >
                <span className="inline-flex items-center gap-2.5">
                  <Icon
                    className={`w-4 h-4 shrink-0 ${
                      isActive ? 'text-[#6482FF]' : 'text-[#9A948F]'
                    }`}
                  />
                  <span>{item.label}</span>
                </span>
                {badgeValue !== null && (
                  <span
                    className={`font-mono text-[11px] font-bold tabular-nums ${
                      item.id === 'today' ? 'text-[#FF6B91]' : 'text-[#9A948F]'
                    }`}
                  >
                    {badgeValue}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Pinned Studios Quick Access */}
        <div className="px-3 pt-2 pb-3 flex-1 min-h-0">
          <div className="px-2 pb-1.5 flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#9A948F] inline-flex items-center gap-1">
              <Pin className="w-3 h-3" aria-hidden="true" />
              <span>Pinned</span>
            </span>
            <button
              type="button"
              onClick={() => onNavigateSection('practice')}
              className="text-[11px] font-semibold text-[#6482FF] hover:text-[#8CA3FF]"
            >
              Edit
            </button>
          </div>

          {pinnedItems.length === 0 ? (
            <button
              type="button"
              onClick={() => onNavigateSection('practice')}
              className="w-full text-left px-2.5 py-2 rounded-xl text-xs text-[#9A948F] hover:text-[#E2DFD8] hover:bg-[#1A1C21] transition-colors"
            >
              Pin favorite studios in Practice
            </button>
          ) : (
            <div className="space-y-1" data-testid="sidebar-pinned-list">
              {pinnedItems.map((studio) => {
                const Icon = getStudioIcon(studio.id);
                const isStudioActive = viewMode === studio.view;
                const accent = getStudioAccentClasses(studio.accent);
                return (
                  <button
                    key={studio.id}
                    type="button"
                    onClick={() => onOpenStudio(studio.id)}
                    aria-current={isStudioActive ? 'page' : undefined}
                    className={`w-full flex items-center gap-2.5 px-2.5 py-2 rounded-xl text-xs font-semibold transition-colors text-left ${
                      isStudioActive
                        ? 'bg-[#2B1620] text-[#E2DFD8] border border-[#FF3366]/50'
                        : 'text-[#9A948F] hover:text-[#E2DFD8] hover:bg-[#1A1C21] border border-transparent'
                    }`}
                  >
                    <Icon
                      className={`w-3.5 h-3.5 shrink-0 ${
                        isStudioActive ? 'text-[#FF6B91]' : accent.accentText
                      }`}
                    />
                    <span className="truncate">{studio.shortTitle}</span>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Sidebar Footer Utilities */}
        <div className="p-3 border-t border-[#2A2B31] space-y-1 shrink-0">
          {/* Theme Swatch Row */}
          <div
            className="px-3 py-2 flex items-center justify-between gap-2"
            data-testid="sidebar-theme-picker"
          >
            <span className="inline-flex items-center gap-2 text-xs font-semibold text-[#9A948F]">
              <Palette className="w-3.5 h-3.5 text-[#E6B84C]" />
              <span>Theme</span>
            </span>
            <div className="flex items-center gap-1.5">
              {THEME_OPTIONS.map((opt) => {
                const isSelected = theme === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => onChangeTheme(opt.id)}
                    aria-label={`Switch theme to ${opt.label}`}
                    aria-pressed={isSelected}
                    title={opt.label}
                    data-testid={`theme-btn-${opt.id}`}
                    className={`w-5 h-5 rounded-full border transition-transform ${
                      isSelected
                        ? 'scale-110 ring-2 ring-[#FF3366] border-white/60'
                        : 'border-[#55524F] hover:scale-105'
                    }`}
                    style={{ backgroundColor: opt.swatch }}
                  />
                );
              })}
            </div>
          </div>

          <button
            type="button"
            onClick={onOpenInsights}
            className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold text-[#9A948F] hover:text-[#E2DFD8] hover:bg-[#1A1C21] transition-colors whitespace-nowrap"
          >
            <BarChart3 className="w-3.5 h-3.5 text-[#2CE09B]" />
            <span>Progress &amp; Heatmap</span>
          </button>

          <button
            type="button"
            onClick={onOpenAudioSettings}
            className="w-full flex items-center justify-between gap-2 px-3 py-2 rounded-xl text-xs font-semibold text-[#9A948F] hover:text-[#E2DFD8] hover:bg-[#1A1C21] transition-colors whitespace-nowrap"
          >
            <span className="inline-flex items-center gap-2.5">
              <Gauge className="w-3.5 h-3.5 text-[#FF6B91]" />
              <span>Audio Settings</span>
            </span>
            <span className="font-mono text-[11px] tabular-nums">{speechRate.toFixed(1)}×</span>
          </button>

          <button
            type="button"
            onClick={onOpenBackup}
            className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold text-[#9A948F] hover:text-[#E2DFD8] hover:bg-[#1A1C21] transition-colors whitespace-nowrap"
          >
            <HardDriveDownload className="w-3.5 h-3.5 text-[#6482FF]" />
            <span>Backup &amp; Restore</span>
          </button>

          <div className="pt-1">
            <PWAInstallButton />
          </div>
        </div>
      </aside>
      )}

      {/* Right Column: Sticky Top Bar + Workspace Content */}
      <div className="flex-1 min-w-0 flex flex-col min-h-screen">
        {zenMode ? (
          <div
            data-testid="zen-floating-bar"
            className="fixed top-3 right-3 z-40 flex items-center gap-1.5 no-print"
          >
            <button
              type="button"
              onClick={cycleTheme}
              aria-label="Cycle visual theme"
              title="Cycle theme"
              className="w-9 h-9 rounded-xl bg-[#131417]/95 border border-[#2A2B31] text-[#E6B84C] hover:border-[#6482FF] flex items-center justify-center shadow-lg transition-colors"
            >
              <Palette className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={onToggleZenMode}
              data-testid="exit-zen-btn"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#131417]/95 border border-[#2A2B31] hover:border-[#FF3366] text-xs font-bold text-[#E2DFD8] shadow-lg transition-colors whitespace-nowrap"
            >
              <Minimize2 className="w-3.5 h-3.5 text-[#FF6B91]" />
              <span>Exit Zen</span>
            </button>
          </div>
        ) : (
        <header
          data-testid="app-topbar"
          className="min-h-14 pt-[env(safe-area-inset-top)] sticky top-0 z-30 bg-[#1D1918]/95 backdrop-blur-sm border-b border-[#2A2B31] px-3 sm:px-6 flex items-center justify-between gap-2 sm:gap-3 no-print"
        >
          {/* Left: Mobile Brand Emblem + Breadcrumb */}
          <div className="flex items-center gap-2 min-w-0 flex-1 overflow-hidden">
            <button
              type="button"
              onClick={() => onNavigateSection('today')}
              className="md:hidden w-8 h-8 rounded-xl bg-[#2B1620] border border-[#FF3366]/40 flex items-center justify-center shrink-0"
              aria-label="Tatami Stack Home"
            >
              <span className="font-jp text-base font-black text-[#FF3366] leading-none">畳</span>
            </button>

            <nav
              aria-label="Breadcrumb"
              className="flex items-center gap-1.5 text-xs sm:text-sm min-w-0 overflow-hidden"
            >
              <button
                type="button"
                onClick={() => onNavigateSection(sectionForBreadcrumb)}
                className={`font-bold transition-colors whitespace-nowrap shrink-0 ${
                  breadcrumb.detail
                    ? 'text-[#9A948F] hover:text-[#E2DFD8]'
                    : 'text-[#E2DFD8]'
                }`}
              >
                {breadcrumb.section}
              </button>
              {breadcrumb.detail && (
                <>
                  <ChevronRight className="w-3.5 h-3.5 text-[#9A948F]/60 shrink-0" aria-hidden="true" />
                  <span
                    className="font-bold text-[#E2DFD8] truncate"
                    data-testid="topbar-breadcrumb-detail"
                  >
                    {breadcrumb.detail}
                  </span>
                </>
              )}
            </nav>
          </div>

          {/* Right: Quick Studio Switcher + Global Search + Mobile Utilities */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            {/* Switch Studio Dropdown Trigger */}
            <div className="relative" ref={switcherRef}>
              <button
                type="button"
                onClick={() => setSwitcherOpen((prev) => !prev)}
                aria-expanded={switcherOpen}
                aria-haspopup="menu"
                aria-label="Switch Studio"
                data-testid="studio-switcher-trigger"
                className={`inline-flex items-center justify-center gap-1 sm:gap-1.5 h-8 sm:h-auto px-2 sm:px-3 sm:py-1.5 rounded-xl border text-xs font-bold transition-colors whitespace-nowrap ${
                  switcherOpen
                    ? 'bg-[#212438] border-[#6482FF] text-[#E2DFD8]'
                    : 'bg-[#131417] border-[#2A2B31] text-[#E2DFD8] hover:border-[#6482FF]'
                }`}
              >
                <TatamiStudiosIcon className="w-3.5 h-3.5 text-[#FF6B91]" />
                <span className="hidden sm:inline">Switch Studio</span>
                <ChevronDown
                  className={`w-3.5 h-3.5 text-[#9A948F] transition-transform ${
                    switcherOpen ? 'rotate-180' : ''
                  }`}
                />
              </button>
            </div>

            {/* Quick Search Button */}
            <button
              type="button"
              onClick={onOpenGlobalSearch}
              data-testid="quick-search-trigger"
              aria-label="Open Quick Search"
              className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-xl bg-[#1A1D28] border border-[#6482FF]/60 text-xs font-semibold text-[#E2DFD8] hover:border-[#6482FF] hover:bg-[#212536] transition-colors whitespace-nowrap"
            >
              <Search className="w-3.5 h-3.5 text-[#6482FF]" />
              <span className="hidden sm:inline">Search</span>
              <kbd className="hidden sm:inline font-mono text-[10px] text-[#9A948F]">⌘K</kbd>
            </button>

            {/* Zen Focus Mode Toggle */}
            <button
              type="button"
              onClick={onToggleZenMode}
              data-testid="zen-mode-trigger"
              aria-label="Enter Zen Focus Mode"
              title="Zen Focus Mode"
              className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-[#131417] border border-[#2A2B31] text-xs font-semibold text-[#9A948F] hover:text-[#E2DFD8] hover:border-[#2CE09B] transition-colors whitespace-nowrap"
            >
              <Maximize2 className="w-3.5 h-3.5 text-[#2CE09B]" />
              <span>Zen</span>
            </button>

            {/* Mobile-only Install, Theme, Audio & Backup Controls */}
            <PWAInstallButton variant="compact" />
            <button
              type="button"
              onClick={cycleTheme}
              aria-label="Switch Theme"
              className="md:hidden w-8 h-8 rounded-xl bg-[#131417] border border-[#2A2B31] text-[#E6B84C] hover:text-[#E2DFD8] flex items-center justify-center shrink-0"
            >
              <Palette className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={onOpenAudioSettings}
              aria-label="Audio Settings"
              className="md:hidden w-8 h-8 rounded-xl bg-[#131417] border border-[#2A2B31] text-[#9A948F] hover:text-[#E2DFD8] flex items-center justify-center shrink-0"
            >
              <Gauge className="w-3.5 h-3.5 text-[#FF6B91]" />
            </button>
            <button
              type="button"
              onClick={onOpenBackup}
              aria-label="Backup and Restore"
              className="md:hidden w-8 h-8 rounded-xl bg-[#131417] border border-[#2A2B31] text-[#9A948F] hover:text-[#E2DFD8] flex items-center justify-center shrink-0"
            >
              <HardDriveDownload className="w-3.5 h-3.5 text-[#6482FF]" />
            </button>
          </div>
        </header>
        )}

        {/* Scrollable Workspace Content */}
        <main
          className={`flex-1 w-full flex flex-col items-center px-3 sm:px-6 ${
            zenMode ? 'py-10 pb-12' : 'py-5 sm:py-7 pb-24 md:pb-10'
          }`}
        >
          {children}
        </main>
      </div>

      {/* Viewport-Safe Switch Studio Popover (outside backdrop-blur header so fixed bounds never clip) */}
      {switcherOpen && !zenMode && (
        <>
          <div
            aria-hidden="true"
            onClick={() => setSwitcherOpen(false)}
            className="fixed inset-0 z-40 bg-black/35 sm:bg-transparent no-print"
          />
          <div
            role="menu"
            aria-label="Switch practice studio"
            data-testid="studio-switcher-menu"
            className="fixed top-16 left-3 right-3 sm:left-auto sm:right-6 sm:w-80 max-h-[calc(100dvh-9rem)] sm:max-h-[min(32rem,calc(100dvh-5.5rem))] flex flex-col rounded-2xl bg-[#131417] border border-[#2A2B31] shadow-2xl z-50 overflow-hidden no-print"
          >
            <div className="flex items-center justify-between px-3.5 py-2.5 border-b border-[#2A2B31] shrink-0">
              <span className="text-xs font-extrabold text-[#E2DFD8]">
                Switch Studio ({STUDIO_CATALOG.length})
              </span>
              <button
                type="button"
                onClick={() => setSwitcherOpen(false)}
                aria-label="Close studio switcher"
                className="w-6 h-6 rounded-lg text-[#9A948F] hover:text-[#E2DFD8] hover:bg-[#1A1C21] flex items-center justify-center"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="overflow-y-auto p-2 flex-1 min-h-0 space-y-2.5">
              {getGroupedSwitcherStudios(pinnedStudios).map((section) => (
                <div
                  key={section.id}
                  data-testid={`switcher-section-${section.id}`}
                  className={
                    section.id === 'pinned'
                      ? 'pb-2 border-b border-[#2A2B31]'
                      : ''
                  }
                >
                  <div className="px-2.5 py-1 flex items-center justify-between gap-2">
                    <span
                      className={`text-[10px] font-bold uppercase tracking-wider inline-flex items-center gap-1.5 ${section.accentClass}`}
                    >
                      {section.id === 'pinned' && <Pin className="w-3 h-3" aria-hidden="true" />}
                      <span>{section.label}</span>
                    </span>
                    {section.badge && (
                      <span className="text-[10px] font-mono text-[#9A948F]">
                        {section.badge}
                      </span>
                    )}
                  </div>

                  <div className="space-y-0.5">
                    {section.items.map((studio) => {
                      const Icon = getStudioIcon(studio.id);
                      const accent = getStudioAccentClasses(studio.accent);
                      const isCurrent = viewMode === studio.view;
                      const isPinned = pinnedStudios.includes(studio.id);
                      return (
                        <div
                          key={studio.id}
                          className={`group flex items-center gap-1 rounded-xl border transition-colors ${
                            isCurrent
                              ? 'bg-[#212438] border-[#6482FF]/50'
                              : 'border-transparent hover:bg-[#1A1C21]'
                          }`}
                        >
                          <button
                            type="button"
                            role="menuitem"
                            onClick={() => {
                              setSwitcherOpen(false);
                              onOpenStudio(studio.id);
                            }}
                            className="flex-1 min-w-0 flex items-center justify-between gap-2 pl-2.5 pr-1.5 py-2 text-left text-xs font-semibold text-[#E2DFD8]"
                          >
                            <span className="inline-flex items-center gap-2 min-w-0">
                              <Icon className={`w-3.5 h-3.5 shrink-0 ${accent.accentText}`} />
                              <span className="truncate">{studio.title}</span>
                            </span>
                            {isCurrent && (
                              <span className="text-[10px] font-mono text-[#6482FF] shrink-0">
                                Active
                              </span>
                            )}
                          </button>

                          {onTogglePinStudio && (
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                onTogglePinStudio(studio.id);
                              }}
                              aria-label={
                                isPinned
                                  ? `Unpin ${studio.title}`
                                  : `Pin ${studio.title} to top`
                              }
                              aria-pressed={isPinned}
                              data-testid={`switcher-pin-${studio.id}`}
                              title={isPinned ? 'Unpin' : 'Pin to top'}
                              className={`mr-1.5 w-6 h-6 rounded-lg flex items-center justify-center shrink-0 transition-colors ${
                                isPinned
                                  ? 'text-[#E6B84C] hover:bg-[#2A2211]'
                                  : 'text-[#9A948F]/60 hover:text-[#E6B84C] hover:bg-[#22242A]'
                              }`}
                            >
                              <Pin className={`w-3 h-3 ${isPinned ? 'fill-current' : ''}`} />
                            </button>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </>
      )}

      {/* Mobile Bottom Navigation Bar (60px height, print-hidden, hidden in Zen Mode) */}
      {!zenMode && (
        <nav
          aria-label="Mobile navigation"
          data-testid="mobile-bottom-nav"
          className="md:hidden fixed bottom-0 inset-x-0 z-30 min-h-[60px] pb-[env(safe-area-inset-bottom)] bg-[#131417]/95 backdrop-blur-sm border-t border-[#2A2B31] grid grid-cols-4 no-print"
        >
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigateSection(item.id)}
                aria-current={isActive ? 'page' : undefined}
                data-testid={`mobile-nav-${item.id}`}
                className={`flex flex-col items-center justify-center gap-1 transition-colors ${
                  isActive ? 'text-[#FF6B91]' : 'text-[#9A948F]'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span className="text-[11px] font-bold leading-none">{item.label}</span>
              </button>
            );
          })}
        </nav>
      )}
    </div>
  );
}
