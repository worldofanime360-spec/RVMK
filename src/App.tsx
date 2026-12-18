import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  ImagePlus,
  Menu,
  MessageCircle,
  Pencil,
  Phone,
  Plus,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { EditorToolbar } from './components/EditorToolbar';
import { InlineText } from './components/InlineText';
import { PortfolioLightbox } from './components/PortfolioLightbox';
import { SettingsDrawer } from './components/SettingsDrawer';
import { StageEditorModal } from './components/StageEditorModal';
import { StageFallbackArt } from './components/StageFallbackArt';
import { DEFAULT_SITE_DATA } from './data/defaultSiteData';
import { PortfolioSiteData, StageItem } from './types/portfolio';
import { generateStandaloneHtml } from './utils/htmlExporter';
import { buildWhatsappUrl, readAndCompressImage } from './utils/imageHelpers';

const STORAGE_KEY = 'rvmk_editable_portfolio_v1';

function loadSavedData(): PortfolioSiteData {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_SITE_DATA;
    const parsed = JSON.parse(raw) as PortfolioSiteData;
    if (!parsed?.brand || !parsed?.work?.stages) return DEFAULT_SITE_DATA;

    const migrated = { ...parsed };
    const legacyDigits = [
      ['883', '825', '3145'].join(''),
      ['842', '815', '2770'].join(''),
    ];
    const hasLegacyPhone = (value?: string): boolean => {
      if (!value) return false;
      const digits = value.replace(/\D/g, '');
      return legacyDigits.some((legacy) => digits.includes(legacy));
    };
    const scrubLegacyText = (value: string): string => {
      let out = value;
      for (const legacy of legacyDigits) {
        const pattern = new RegExp(
          `(?:\\+?91[\\s-]*)?${legacy.slice(0, 5)}[\\s-]*${legacy.slice(5)}`,
          'g'
        );
        out = out.replace(pattern, DEFAULT_SITE_DATA.brand.phoneDisplay);
      }
      return out;
    };
    const scrubDeep = <T,>(node: T): T => {
      if (typeof node === 'string') {
        return scrubLegacyText(node) as unknown as T;
      }
      if (Array.isArray(node)) {
        return node.map((item) => scrubDeep(item)) as unknown as T;
      }
      if (node && typeof node === 'object') {
        const copy: Record<string, unknown> = {};
        for (const [key, val] of Object.entries(node as Record<string, unknown>)) {
          copy[key] = scrubDeep(val);
        }
        return copy as T;
      }
      return node;
    };

    const scrubbed = scrubDeep(migrated);
    scrubbed.brand = {
      ...scrubbed.brand,
      phoneDisplay: hasLegacyPhone(parsed.brand.phoneDisplay)
        ? DEFAULT_SITE_DATA.brand.phoneDisplay
        : scrubbed.brand.phoneDisplay,
      phoneHref: hasLegacyPhone(parsed.brand.phoneHref)
        ? DEFAULT_SITE_DATA.brand.phoneHref
        : parsed.brand.phoneHref,
      whatsappNumber: hasLegacyPhone(parsed.brand.whatsappNumber)
        ? DEFAULT_SITE_DATA.brand.whatsappNumber
        : parsed.brand.whatsappNumber,
    };
    Object.assign(migrated, scrubbed);
    if (
      migrated.work?.categories?.some(
        (c) => c.id === 'ivory' || c.id === 'teal' || c.id === 'peach'
      )
    ) {
      const styleMap: Record<string, string> = {
        red: 'red',
        ivory: 'white',
        teal: 'green',
        peach: 'yellow',
      };
      migrated.work = {
        ...migrated.work,
        categories: DEFAULT_SITE_DATA.work.categories,
        stages: migrated.work.stages.map((s) => ({
          ...s,
          style: styleMap[s.style] || s.style || 'red',
        })),
      };
    }
    return migrated;
  } catch {
    return DEFAULT_SITE_DATA;
  }
}

export default function App() {
  const [siteData, setSiteData] = useState<PortfolioSiteData>(() => loadSavedData());
  const [history, setHistory] = useState<PortfolioSiteData[]>([]);
  const [isEditMode, setIsEditMode] = useState<boolean>(true);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeSection, setActiveSection] = useState<string>('home');

  const [activeFilter, setActiveFilter] = useState<string>('all');
  const [brokenImages, setBrokenImages] = useState<Record<string, boolean>>({});
  const [logoBroken, setLogoBroken] = useState<boolean>(false);
  const [heroImgBroken, setHeroImgBroken] = useState<boolean>(false);

  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [stageModalOpen, setStageModalOpen] = useState<boolean>(false);
  const [editingStage, setEditingStage] = useState<StageItem | null>(null);
  const [settingsOpen, setSettingsOpen] = useState<boolean>(false);
  const [resetConfirmOpen, setResetConfirmOpen] = useState<boolean>(false);
  const [toastMessage, setToastMessage] = useState<string>('');
  const [newAreaName, setNewAreaName] = useState<string>('');

  // Form state for live WhatsApp enquiry preview
  const [formState, setFormState] = useState({
    name: '',
    phone: '',
    event: siteData.hero.eventChips[0]?.label || 'Wedding',
    place: siteData.areas.places[0] || 'Neyveli',
    date: '',
    message: '',
  });

  // Persist edits automatically to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(siteData));
    } catch {
      // Ignore quota errors on large local uploads
    }
  }, [siteData]);

  // Reset broken image flags when image URLs change
  useEffect(() => {
    setLogoBroken(false);
  }, [siteData.brand.logoSrc]);

  useEffect(() => {
    setHeroImgBroken(false);
  }, [siteData.hero.imageSrc]);

  // Track active scroll section & smooth section reveal
  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY + 150;
      const sections = document.querySelectorAll('main section[id]');
      let current = 'home';
      sections.forEach((sec) => {
        if ((sec as HTMLElement).offsetTop <= y) {
          current = sec.id;
        }
      });
      setActiveSection(current);
    };
    window.addEventListener('scroll', onScroll, { passive: true });

    const revealEls = document.querySelectorAll('.reveal-section');
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08, rootMargin: '0px 0px -40px 0px' }
    );
    revealEls.forEach((el) => observer.observe(el));

    return () => {
      window.removeEventListener('scroll', onScroll);
      observer.disconnect();
    };
  }, []);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
    window.setTimeout(() => {
      setToastMessage((prev) => (prev === msg ? '' : prev));
    }, 3200);
  }, []);

  const updateSite = useCallback(
    (updater: PortfolioSiteData | ((prev: PortfolioSiteData) => PortfolioSiteData)) => {
      setSiteData((prev) => {
        const next = typeof updater === 'function' ? updater(prev) : updater;
        setHistory((h) => [...h.slice(-19), prev]);
        return next;
      });
    },
    []
  );

  const handleUndo = () => {
    if (history.length === 0) return;
    const previous = history[history.length - 1];
    setHistory((h) => h.slice(0, -1));
    setSiteData(previous);
    showToast('Reverted last change');
  };

  const handleConfirmReset = () => {
    setHistory((h) => [...h.slice(-19), siteData]);
    setSiteData(DEFAULT_SITE_DATA);
    setBrokenImages({});
    setResetConfirmOpen(false);
    showToast('Restored original portfolio');
  };

  const handleExportHtml = () => {
    const html = generateStandaloneHtml(siteData);
    const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'index.html';
    a.click();
    URL.revokeObjectURL(url);
    showToast('Downloaded updated index.html');
  };

  const handleHeroImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const res = await readAndCompressImage(file, 1600, 0.84);
      updateSite((prev) => ({
        ...prev,
        hero: { ...prev.hero, imageSrc: res.dataUrl },
      }));
      setHeroImgBroken(false);
      showToast('Updated hero photo');
    } catch {
      showToast('Could not load selected image');
    }
  };

  const handleSaveStage = (stage: StageItem, isNew: boolean) => {
    updateSite((prev) => {
      const stages = isNew
        ? [stage, ...prev.work.stages]
        : prev.work.stages.map((s) => (s.id === stage.id ? stage : s));
      return { ...prev, work: { ...prev.work, stages } };
    });
    setBrokenImages((prev) => {
      const next = { ...prev };
      delete next[stage.id];
      return next;
    });
    showToast(isNew ? 'Added new stage photo' : 'Updated stage photo');
  };

  const handleDeleteStage = (id: string) => {
    updateSite((prev) => ({
      ...prev,
      work: {
        ...prev.work,
        stages: prev.work.stages.filter((s) => s.id !== id),
      },
    }));
    showToast('Removed stage photo');
  };

  const handleMoveStage = (id: string, direction: -1 | 1) => {
    updateSite((prev) => {
      const idx = prev.work.stages.findIndex((s) => s.id === id);
      if (idx === -1) return prev;
      const target = idx + direction;
      if (target < 0 || target >= prev.work.stages.length) return prev;
      const nextStages = [...prev.work.stages];
      const [item] = nextStages.splice(idx, 1);
      nextStages.splice(target, 0, item);
      return { ...prev, work: { ...prev.work, stages: nextStages } };
    });
  };

  const filteredStages = useMemo(() => {
    if (activeFilter === 'all') return siteData.work.stages;
    return siteData.work.stages.filter((s) => s.style === activeFilter);
  }, [siteData.work.stages, activeFilter]);

  const categoryLabelMap = useMemo(() => {
    const map: Record<string, string> = {};
    siteData.work.categories.forEach((c) => {
      map[c.id] = c.label;
    });
    return map;
  }, [siteData.work.categories]);

  const hasCustomChanges = useMemo(() => {
    return JSON.stringify(siteData) !== JSON.stringify(DEFAULT_SITE_DATA);
  }, [siteData]);

  const defaultWaHref = buildWhatsappUrl(
    siteData.brand.whatsappNumber,
    siteData.brand.whatsappDefaultGreeting
  );
  const telHref = `tel:${siteData.brand.phoneHref}`;
  const todayIso = new Date().toISOString().split('T')[0];

  const handleEnquirySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const lines = [
      `Hello ${siteData.brand.name}, I would like to enquire about event decoration.`,
      `Name: ${formState.name}`,
      `Phone: ${formState.phone}`,
      `Event: ${formState.event}`,
      `Town: ${formState.place}`,
      `Date: ${formState.date || 'Not decided yet'}`,
      `Details: ${formState.message || '-'}`,
    ].join('\n');
    const url = buildWhatsappUrl(siteData.brand.whatsappNumber, lines);
    const link = document.createElement('a');
    link.href = url;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    link.click();
  };

  const { theme } = siteData;

  return (
    <div
      className="min-h-screen text-[17px] leading-[1.65]"
      style={{
        backgroundColor: theme.ivory,
        color: theme.ink,
      }}
    >
      {/* Top Studio Bar */}
      <EditorToolbar
        isEditMode={isEditMode}
        canUndo={history.length > 0}
        hasCustomChanges={hasCustomChanges}
        onToggleMode={setIsEditMode}
        onUndo={handleUndo}
        onReset={() => setResetConfirmOpen(true)}
        onOpenSettings={() => setSettingsOpen(true)}
        onExportHtml={handleExportHtml}
      />

      {/* Toast Feedback */}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed left-1/2 top-14 z-[130] -translate-x-1/2 rounded-md border border-[#c9a05a]/40 bg-[#1d171b] px-4 py-2 text-xs font-medium text-[#faf6ef] shadow-lg"
        >
          {toastMessage}
        </div>
      )}

      {/* Website Header (3-Zone Top Bar Contract) */}
      <header
        className={`${
          isEditMode ? 'relative' : 'sticky top-[49px] z-40'
        } border-b backdrop-blur-xl transition-shadow duration-300`}
        style={{
          backgroundColor: `${theme.ivory}cc`,
          borderColor: theme.line,
          boxShadow: 'inset 0 -1px 0 rgba(255,255,255,0.6), 0 8px 30px -18px rgba(36,12,21,0.12)',
        }}
      >
        <div className="mx-auto flex h-[72px] max-w-[1240px] items-center justify-between gap-8 px-4 sm:px-[6%]">
          {/* Zone 1: Brand Wordmark / Logo */}
          <a
            href="#home"
            aria-label={`${siteData.brand.name} home`}
            className="flex shrink-0 items-center whitespace-nowrap"
          >
            {!logoBroken && siteData.brand.logoSrc ? (
              <img
                src={siteData.brand.logoSrc}
                alt={`${siteData.brand.name} logo`}
                referrerPolicy="no-referrer"
                onError={() => setLogoBroken(true)}
                className="block h-12 w-auto max-w-[150px] object-contain"
              />
            ) : (
              <span
                className="font-serif-display text-[26px] font-semibold tracking-[0.12em] whitespace-nowrap"
                style={{ color: theme.brass }}
              >
                {siteData.brand.shortWordmark}
              </span>
            )}
          </a>

          {/* Zone 2: 5 Clean Single-Line Nav Links */}
          <nav
            id="main-nav"
            aria-label="Main"
            className={`${
              mobileMenuOpen
                ? 'absolute left-0 right-0 top-full flex flex-col border-b px-6 pb-4 pt-2 shadow-md md:static md:flex-row md:border-0 md:p-0 md:shadow-none'
                : 'hidden md:flex md:items-center md:gap-7'
            } text-[15px] font-medium`}
            style={{
              backgroundColor: mobileMenuOpen ? theme.ivory : 'transparent',
              borderColor: theme.line,
            }}
          >
            {[
              { id: 'work', label: 'Our work' },
              { id: 'services', label: 'Services' },
              { id: 'process', label: 'How it works' },
              { id: 'areas', label: 'Areas' },
              { id: 'faq', label: 'FAQ' },
            ].map((item) => (
              <a
                key={item.id}
                href={`#${item.id}`}
                onClick={() => setMobileMenuOpen(false)}
                className="border-b-2 py-2.5 whitespace-nowrap shrink-0 transition-colors md:py-2"
                style={{
                  borderColor:
                    activeSection === item.id ? theme.brass : 'transparent',
                }}
              >
                {item.label}
              </a>
            ))}
          </nav>

          {/* Zone 3: 1 Primary CTA */}
          <div className="flex shrink-0 items-center gap-2.5">
            <a
              href={defaultWaHref}
              target="_blank"
              rel="noopener noreferrer"
              className="gloss-btn hidden items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold text-white whitespace-nowrap shrink-0 sm:inline-flex"
              style={{ backgroundColor: theme.whatsapp }}
            >
              <MessageCircle className="h-4 w-4" />
              WhatsApp
            </a>
            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={mobileMenuOpen}
              aria-controls="main-nav"
              className="flex h-11 w-11 items-center justify-center rounded-md border bg-white md:hidden"
              style={{ borderColor: theme.line, color: theme.ink }}
            >
              {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>
      </header>

      <main id="main">
        {/* Hero Section */}
        <section
          id="home"
          className="relative grid grid-cols-1 items-stretch overflow-hidden md:grid-cols-[5fr_6fr]"
          style={{ backgroundColor: theme.wine, color: '#ffffff' }}
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -left-24 -top-24 h-96 w-96 rounded-full opacity-25 blur-3xl"
            style={{ background: theme.gold }}
          />
          <div className="relative z-10 self-center px-6 py-12 sm:px-[8%] sm:py-16 lg:max-w-[640px]">
            <InlineText
              as="h1"
              editable={isEditMode}
              darkSurface
              value={siteData.hero.headline}
              onChange={(val) =>
                updateSite((p) => ({
                  ...p,
                  hero: { ...p.hero, headline: val },
                }))
              }
              className="text-balance text-[38px] font-semibold leading-[1.1] tracking-[-0.015em] sm:text-[50px] lg:text-[60px]"
            />

            <InlineText
              as="p"
              multiline
              editable={isEditMode}
              darkSurface
              value={siteData.hero.lead}
              onChange={(val) =>
                updateSite((p) => ({
                  ...p,
                  hero: { ...p.hero, lead: val },
                }))
              }
              className="mt-5 max-w-[50ch] text-lg leading-relaxed text-[#eadfd6]"
            />

            <div className="mt-7 flex flex-wrap gap-3">
              <a
                href="#work"
                className="gloss-btn inline-flex items-center justify-center rounded-lg px-5 py-3.5 text-[15px] font-semibold whitespace-nowrap"
                style={{ backgroundColor: theme.gold, color: '#2a0f18' }}
              >
                <InlineText
                  as="span"
                  editable={isEditMode}
                  value={siteData.hero.primaryCtaLabel}
                  onChange={(val) =>
                    updateSite((p) => ({
                      ...p,
                      hero: { ...p.hero, primaryCtaLabel: val },
                    }))
                  }
                />
              </a>

              <a
                href={telHref}
                className="glass-dark inline-flex items-center justify-center gap-2 rounded-lg px-5 py-3.5 text-[15px] font-semibold text-white whitespace-nowrap transition-transform duration-200 hover:-translate-y-0.5 hover:border-white/40"
              >
                <Phone className="h-4 w-4 shrink-0" />
                <InlineText
                  as="span"
                  editable={isEditMode}
                  darkSurface
                  value={siteData.hero.secondaryCtaLabel}
                  onChange={(val) =>
                    updateSite((p) => ({
                      ...p,
                      hero: { ...p.hero, secondaryCtaLabel: val },
                    }))
                  }
                />
              </a>
            </div>

            <div className="mt-9 border-t border-white/20 pt-6">
              <InlineText
                as="p"
                editable={isEditMode}
                darkSurface
                value={siteData.hero.quickChatLabel}
                onChange={(val) =>
                  updateSite((p) => ({
                    ...p,
                    hero: { ...p.hero, quickChatLabel: val },
                  }))
                }
                className="mb-3 text-[15px] text-[#d9c9bd]"
              />

              <div className="flex flex-wrap gap-2">
                {siteData.hero.eventChips.map((chip) => {
                  const chipWa = buildWhatsappUrl(
                    siteData.brand.whatsappNumber,
                    `Hello ${siteData.brand.name}, I am planning ${chip.messageSubject} and would like to discuss stage decoration.`
                  );
                  return isEditMode ? (
                    <div
                      key={chip.id}
                      className="glass-dark inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-sm font-medium text-[#f4ece0]"
                    >
                      <InlineText
                        as="span"
                        editable
                        darkSurface
                        value={chip.label}
                        onChange={(val) =>
                          updateSite((p) => ({
                            ...p,
                            hero: {
                              ...p.hero,
                              eventChips: p.hero.eventChips.map((c) =>
                                c.id === chip.id ? { ...c, label: val } : c
                              ),
                            },
                          }))
                        }
                      />
                    </div>
                  ) : (
                    <a
                      key={chip.id}
                      href={chipWa}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="glass-dark inline-block rounded-lg px-4 py-2 text-sm font-medium text-[#f4ece0] whitespace-nowrap transition-transform duration-200 hover:-translate-y-0.5 hover:border-[#c9a05a]/70"
                    >
                      {chip.label}
                    </a>
                  );
                })}
              </div>
            </div>
          </div>

          <div
            className="relative order-first min-h-[280px] md:order-none md:min-h-[580px]"
            style={{ backgroundColor: theme.night }}
          >
            {!heroImgBroken && siteData.hero.imageSrc ? (
              <img
                src={siteData.hero.imageSrc}
                alt={siteData.hero.imageAlt}
                referrerPolicy="no-referrer"
                onError={() => setHeroImgBroken(true)}
                className="h-full w-full object-cover md:absolute md:inset-0"
              />
            ) : (
              <div className="flex h-full w-full md:absolute md:inset-0">
                <StageFallbackArt
                  title={siteData.hero.imageAlt}
                  categoryLabel={siteData.brand.name}
                  styleKey="red"
                  aspectRatio="auto"
                />
              </div>
            )}

            {isEditMode && (
              <label className="absolute bottom-4 right-4 z-20 inline-flex cursor-pointer items-center gap-2 rounded-md border border-white/25 bg-[#1d171b]/85 px-3.5 py-2 text-xs font-semibold text-white backdrop-blur-sm transition-colors hover:bg-[#1d171b]">
                <Upload className="h-3.5 w-3.5" />
                <span>Replace hero photo</span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleHeroImageUpload}
                  className="sr-only"
                />
              </label>
            )}
          </div>
        </section>

        {/* Portfolio ("Our work") Section */}
        <section
          id="work"
          className="relative overflow-hidden px-[6%] py-16 sm:py-20"
          style={{ backgroundColor: theme.night, color: '#f4ece0' }}
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute right-0 top-0 h-[420px] w-[420px] rounded-full opacity-15 blur-3xl"
            style={{ background: theme.gold }}
          />
          <div className="relative z-10 mx-auto max-w-[1180px]">
            <div className="flex flex-wrap items-end justify-between gap-7">
              <div>
                <InlineText
                  as="h2"
                  editable={isEditMode}
                  darkSurface
                  value={siteData.work.heading}
                  onChange={(val) =>
                    updateSite((p) => ({
                      ...p,
                      work: { ...p.work, heading: val },
                    }))
                  }
                  className="text-balance text-[30px] font-semibold leading-[1.1] tracking-[-0.01em] text-white sm:text-[42px]"
                />
                <InlineText
                  as="p"
                  multiline
                  editable={isEditMode}
                  darkSurface
                  value={siteData.work.subheading}
                  onChange={(val) =>
                    updateSite((p) => ({
                      ...p,
                      work: { ...p.work, subheading: val },
                    }))
                  }
                  className="mt-3 max-w-[52ch] text-[#cdbfb0]"
                />
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <div
                  className="glass-dark flex flex-wrap gap-1 rounded-xl p-1"
                  role="group"
                  aria-label="Filter photos by colour"
                >
                  <button
                    type="button"
                    onClick={() => setActiveFilter('all')}
                    aria-pressed={activeFilter === 'all'}
                    className="smooth-ease rounded-lg px-3.5 py-2 text-sm font-medium whitespace-nowrap transition-all duration-200"
                    style={{
                      backgroundColor:
                        activeFilter === 'all' ? theme.gold : 'transparent',
                      color: activeFilter === 'all' ? '#2a0f18' : '#f4ece0',
                    }}
                  >
                    All
                  </button>
                  {siteData.work.categories.map((cat) => {
                    const isActive = activeFilter === cat.id;
                    return (
                      <button
                        key={cat.id}
                        type="button"
                        onClick={() => setActiveFilter(cat.id)}
                        aria-pressed={isActive}
                        className="smooth-ease rounded-lg px-3.5 py-2 text-sm font-medium whitespace-nowrap transition-all duration-200"
                        style={{
                          backgroundColor: isActive ? theme.gold : 'transparent',
                          color: isActive ? '#2a0f18' : '#f4ece0',
                        }}
                      >
                        {cat.label}
                      </button>
                    );
                  })}
                </div>

                {isEditMode && (
                  <button
                    type="button"
                    onClick={() => {
                      setEditingStage(null);
                      setStageModalOpen(true);
                    }}
                    className="gloss-btn inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2.5 text-sm font-semibold text-white whitespace-nowrap"
                    style={{ backgroundColor: theme.whatsapp }}
                  >
                    <ImagePlus className="h-4 w-4" />
                    Add stage photo
                  </button>
                )}
              </div>
            </div>

            <p className="mt-6 mb-3.5 text-sm text-[#b9a99b] tabular-nums">
              {filteredStages.length}{' '}
              {filteredStages.length === 1 ? 'stage' : 'stages'}
              {activeFilter !== 'all' && categoryLabelMap[activeFilter]
                ? ` in ${categoryLabelMap[activeFilter].toLowerCase()}`
                : ''}
            </p>

            {filteredStages.length === 0 ? (
              <div className="rounded-md border border-white/15 bg-white/5 px-6 py-12 text-center">
                <p className="text-base text-[#e6dacd]">
                  No stage designs in this category yet.
                </p>
                {isEditMode && (
                  <button
                    type="button"
                    onClick={() => {
                      setEditingStage(null);
                      setStageModalOpen(true);
                    }}
                    className="mt-4 inline-flex items-center gap-1.5 rounded-md px-4 py-2 text-sm font-semibold text-[#2a0f18]"
                    style={{ backgroundColor: theme.gold }}
                  >
                    <Plus className="h-4 w-4" />
                    Add stage photo
                  </button>
                )}
              </div>
            ) : (
              <div className="columns-2 gap-3.5 md:columns-3">
                {filteredStages.map((stage, idx) => {
                  const isBroken = Boolean(brokenImages[stage.id]);
                  const catName = categoryLabelMap[stage.style] || stage.style;
                  const globalIdx = siteData.work.stages.findIndex(
                    (s) => s.id === stage.id
                  );

                  return (
                    <div
                      key={stage.id}
                      className="smooth-ease group relative mb-3.5 break-inside-avoid overflow-hidden rounded-xl border border-white/10 bg-[#3a1a25] shadow-[0_14px_32px_-16px_rgba(0,0,0,0.65)] transition-transform duration-300 hover:-translate-y-0.5"
                    >
                      <button
                        type="button"
                        onClick={() => setLightboxIndex(idx)}
                        className="block w-full cursor-zoom-in overflow-hidden border-0 bg-transparent p-0 text-left focus-visible:outline-none"
                        aria-label={`View larger photo: ${stage.alt}`}
                      >
                        {isBroken ? (
                          <div className="smooth-ease transition-transform duration-500 group-hover:scale-[1.03]">
                            <StageFallbackArt
                              title={stage.alt}
                              categoryLabel={catName}
                              styleKey={stage.style}
                              aspectRatio={
                                stage.width && stage.height
                                  ? `${stage.width} / ${stage.height}`
                                  : '3 / 2'
                              }
                              compact
                            />
                          </div>
                        ) : (
                          <>
                            <img
                              src={stage.src}
                              alt={stage.alt}
                              loading="lazy"
                              referrerPolicy="no-referrer"
                              onError={() =>
                                setBrokenImages((prev) => ({
                                  ...prev,
                                  [stage.id]: true,
                                }))
                              }
                              className="smooth-ease block h-auto w-full object-cover transition-transform duration-500 group-hover:scale-[1.035]"
                            />
                            <div
                              className="smooth-ease pointer-events-none absolute inset-x-0 bottom-0 px-3.5 pb-3 pt-10 opacity-0 backdrop-blur-[2px] transition-opacity duration-200 group-hover:opacity-100 group-focus-within:opacity-100"
                              style={{
                                background:
                                  'linear-gradient(to top, rgba(16,6,10,0.88) 0%, rgba(16,6,10,0.45) 65%, transparent 100%)',
                              }}
                            >
                              <p className="text-xs font-medium text-[#e5c9a8]">
                                {catName}
                              </p>
                              <p className="line-clamp-2 text-xs text-[#f4ece0]">
                                {stage.alt}
                              </p>
                            </div>
                          </>
                        )}
                      </button>

                      {isEditMode && (
                        <div className="absolute right-2 top-2 z-10 flex items-center gap-1 rounded-md bg-[#1d171b]/88 p-1 backdrop-blur-sm">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleMoveStage(stage.id, -1);
                            }}
                            disabled={globalIdx === 0}
                            title="Move earlier"
                            aria-label="Move stage earlier"
                            className="flex h-7 w-7 items-center justify-center rounded text-white/85 hover:bg-white/15 disabled:opacity-35"
                          >
                            <ArrowUp className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleMoveStage(stage.id, 1);
                            }}
                            disabled={
                              globalIdx === siteData.work.stages.length - 1
                            }
                            title="Move later"
                            aria-label="Move stage later"
                            className="flex h-7 w-7 items-center justify-center rounded text-white/85 hover:bg-white/15 disabled:opacity-35"
                          >
                            <ArrowDown className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setEditingStage(stage);
                              setStageModalOpen(true);
                            }}
                            title="Edit photo & caption"
                            aria-label="Edit stage photo"
                            className="inline-flex h-7 items-center gap-1 rounded bg-[#c9a05a] px-2 text-xs font-semibold text-[#240c15] hover:opacity-90"
                          >
                            <Pencil className="h-3 w-3" />
                            Edit
                          </button>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </section>

        {/* Services Section */}
        <section id="services" className="reveal-section px-[6%] py-16 sm:py-20">
          <div className="mx-auto grid max-w-[1180px] grid-cols-1 items-start gap-9 lg:grid-cols-[5fr_7fr] lg:gap-16">
            <div>
              <InlineText
                as="h2"
                editable={isEditMode}
                value={siteData.services.heading}
                onChange={(val) =>
                  updateSite((p) => ({
                    ...p,
                    services: { ...p.services, heading: val },
                  }))
                }
                className="text-balance text-[30px] font-semibold leading-[1.1] tracking-[-0.01em] sm:text-[42px]"
              />
              <InlineText
                as="p"
                multiline
                editable={isEditMode}
                value={siteData.services.intro}
                onChange={(val) =>
                  updateSite((p) => ({
                    ...p,
                    services: { ...p.services, intro: val },
                  }))
                }
                className="mt-4 max-w-[44ch]"
                style={{ color: theme.muted }}
              />
            </div>

            <div>
              {siteData.services.items.map((svc, index) => (
                <article
                  key={svc.id}
                  className="py-6"
                  style={{
                    borderTop: `1px solid ${theme.line}`,
                    borderBottom:
                      index === siteData.services.items.length - 1
                        ? `1px solid ${theme.line}`
                        : undefined,
                  }}
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1">
                      <InlineText
                        as="h3"
                        editable={isEditMode}
                        value={svc.title}
                        onChange={(val) =>
                          updateSite((p) => ({
                            ...p,
                            services: {
                              ...p.services,
                              items: p.services.items.map((item) =>
                                item.id === svc.id
                                  ? { ...item, title: val }
                                  : item
                              ),
                            },
                          }))
                        }
                        className="mb-1.5 text-[22px] font-semibold leading-tight"
                      />
                      <InlineText
                        as="p"
                        multiline
                        editable={isEditMode}
                        value={svc.description}
                        onChange={(val) =>
                          updateSite((p) => ({
                            ...p,
                            services: {
                              ...p.services,
                              items: p.services.items.map((item) =>
                                item.id === svc.id
                                  ? { ...item, description: val }
                                  : item
                              ),
                            },
                          }))
                        }
                        className="max-w-[58ch]"
                        style={{ color: theme.muted }}
                      />
                    </div>

                    {isEditMode && siteData.services.items.length > 1 && (
                      <button
                        type="button"
                        onClick={() =>
                          updateSite((p) => ({
                            ...p,
                            services: {
                              ...p.services,
                              items: p.services.items.filter(
                                (item) => item.id !== svc.id
                              ),
                            },
                          }))
                        }
                        aria-label={`Remove ${svc.title}`}
                        className="rounded-md p-2 text-red-700/80 hover:bg-red-50 hover:text-red-800"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                </article>
              ))}

              {isEditMode && (
                <button
                  type="button"
                  onClick={() =>
                    updateSite((p) => ({
                      ...p,
                      services: {
                        ...p.services,
                        items: [
                          ...p.services.items,
                          {
                            id: `svc-${Date.now()}`,
                            title: 'New décor service',
                            description:
                              'Describe the stage, floral, or lighting setup included.',
                          },
                        ],
                      },
                    }))
                  }
                  className="mt-5 inline-flex items-center gap-1.5 rounded-md border px-3.5 py-2 text-sm font-semibold transition-colors hover:bg-white"
                  style={{ borderColor: theme.line, color: theme.wine }}
                >
                  <Plus className="h-4 w-4" />
                  Add service
                </button>
              )}
            </div>
          </div>
        </section>

        {/* Process ("How it works") Section */}
        <section
          id="process"
          className="reveal-section px-[6%] py-16 sm:py-20"
          style={{ backgroundColor: theme.sand }}
        >
          <div className="mx-auto max-w-[1180px]">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <InlineText
                as="h2"
                editable={isEditMode}
                value={siteData.process.heading}
                onChange={(val) =>
                  updateSite((p) => ({
                    ...p,
                    process: { ...p.process, heading: val },
                  }))
                }
                className="text-balance text-[30px] font-semibold leading-[1.1] tracking-[-0.01em] sm:text-[42px]"
              />
              {isEditMode && (
                <button
                  type="button"
                  onClick={() =>
                    updateSite((p) => ({
                      ...p,
                      process: {
                        ...p.process,
                        steps: [
                          ...p.process.steps,
                          {
                            id: `step-${Date.now()}`,
                            title: 'New step',
                            description: 'Describe what happens at this stage.',
                          },
                        ],
                      },
                    }))
                  }
                  className="inline-flex items-center gap-1.5 rounded-md border bg-white px-3.5 py-2 text-sm font-semibold hover:opacity-90"
                  style={{ borderColor: theme.line, color: theme.wine }}
                >
                  <Plus className="h-4 w-4" />
                  Add step
                </button>
              )}
            </div>

            <ol className="mt-9 grid list-none grid-cols-1 gap-5 p-0 sm:grid-cols-2 lg:grid-cols-4">
              {siteData.process.steps.map((step, idx) => (
                <li
                  key={step.id}
                  className="glass-light smooth-ease relative rounded-xl p-6 transition-transform duration-200 hover:-translate-y-0.5"
                >
                  <div className="mb-2.5 flex items-center justify-between">
                    <span
                      className="font-serif-display text-[30px] font-semibold leading-none tabular-nums"
                      style={{ color: theme.brass }}
                    >
                      {idx + 1}
                    </span>
                    {isEditMode && siteData.process.steps.length > 1 && (
                      <button
                        type="button"
                        onClick={() =>
                          updateSite((p) => ({
                            ...p,
                            process: {
                              ...p.process,
                              steps: p.process.steps.filter(
                                (s) => s.id !== step.id
                              ),
                            },
                          }))
                        }
                        aria-label={`Remove step ${idx + 1}`}
                        className="rounded p-1.5 text-red-700/80 hover:bg-red-50 hover:text-red-800"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                  <InlineText
                    as="h3"
                    editable={isEditMode}
                    value={step.title}
                    onChange={(val) =>
                      updateSite((p) => ({
                        ...p,
                        process: {
                          ...p.process,
                          steps: p.process.steps.map((s) =>
                            s.id === step.id ? { ...s, title: val } : s
                          ),
                        },
                      }))
                    }
                    className="mb-1.5 text-[21px] font-semibold"
                  />
                  <InlineText
                    as="p"
                    multiline
                    editable={isEditMode}
                    value={step.description}
                    onChange={(val) =>
                      updateSite((p) => ({
                        ...p,
                        process: {
                          ...p.process,
                          steps: p.process.steps.map((s) =>
                            s.id === step.id ? { ...s, description: val } : s
                          ),
                        },
                      }))
                    }
                    className="text-base"
                    style={{ color: theme.muted }}
                  />
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* Service Areas Section */}
        <section id="areas" className="reveal-section px-[6%] py-16 sm:py-20">
          <div className="mx-auto max-w-[1180px]">
            <InlineText
              as="h2"
              editable={isEditMode}
              value={siteData.areas.heading}
              onChange={(val) =>
                updateSite((p) => ({
                  ...p,
                  areas: { ...p.areas, heading: val },
                }))
              }
              className="text-balance text-[30px] font-semibold leading-[1.1] tracking-[-0.01em] sm:text-[42px]"
            />

            <ul className="mt-6 mb-5 flex list-none flex-wrap gap-3 p-0">
              {siteData.areas.places.map((place, idx) => (
                <li
                  key={`${place}-${idx}`}
                  className="glass-light smooth-ease inline-flex items-center gap-2 rounded-lg px-4 py-2.5 text-[16px] transition-transform duration-200 hover:-translate-y-0.5"
                >
                  <InlineText
                    as="span"
                    editable={isEditMode}
                    value={place}
                    onChange={(val) =>
                      updateSite((p) => ({
                        ...p,
                        areas: {
                          ...p.areas,
                          places: p.areas.places.map((pl, i) =>
                            i === idx ? val : pl
                          ),
                        },
                      }))
                    }
                  />
                  {isEditMode && siteData.areas.places.length > 1 && (
                    <button
                      type="button"
                      onClick={() =>
                        updateSite((p) => ({
                          ...p,
                          areas: {
                            ...p.areas,
                            places: p.areas.places.filter((_, i) => i !== idx),
                          },
                        }))
                      }
                      aria-label={`Remove ${place}`}
                      className="rounded p-0.5 text-[#625860] hover:text-red-700"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  )}
                </li>
              ))}

              {isEditMode && (
                <li className="inline-flex items-center gap-1.5">
                  <input
                    type="text"
                    value={newAreaName}
                    onChange={(e) => setNewAreaName(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && newAreaName.trim()) {
                        e.preventDefault();
                        const added = newAreaName.trim();
                        updateSite((p) => ({
                          ...p,
                          areas: {
                            ...p.areas,
                            places: [...p.areas.places, added],
                          },
                        }));
                        setNewAreaName('');
                      }
                    }}
                    placeholder="Add town..."
                    className="w-36 rounded-md border bg-white px-3 py-2 text-sm focus:outline-none"
                    style={{ borderColor: theme.line }}
                  />
                  <button
                    type="button"
                    onClick={() => {
                      if (!newAreaName.trim()) return;
                      const added = newAreaName.trim();
                      updateSite((p) => ({
                        ...p,
                        areas: {
                          ...p.areas,
                          places: [...p.areas.places, added],
                        },
                      }));
                      setNewAreaName('');
                    }}
                    className="inline-flex items-center gap-1 rounded-md px-3 py-2 text-sm font-semibold text-white"
                    style={{ backgroundColor: theme.wine }}
                  >
                    <Plus className="h-4 w-4" />
                    Add
                  </button>
                </li>
              )}
            </ul>

            <InlineText
              as="p"
              editable={isEditMode}
              value={siteData.areas.note}
              onChange={(val) =>
                updateSite((p) => ({
                  ...p,
                  areas: { ...p.areas, note: val },
                }))
              }
              style={{ color: theme.muted }}
            />
          </div>
        </section>

        {/* FAQ Section */}
        <section
          id="faq"
          className="reveal-section px-[6%] py-16 sm:py-20"
          style={{ backgroundColor: theme.sand }}
        >
          <div className="mx-auto max-w-[1180px]">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <InlineText
                as="h2"
                editable={isEditMode}
                value={siteData.faq.heading}
                onChange={(val) =>
                  updateSite((p) => ({
                    ...p,
                    faq: { ...p.faq, heading: val },
                  }))
                }
                className="text-balance text-[30px] font-semibold leading-[1.1] tracking-[-0.01em] sm:text-[42px]"
              />
              {isEditMode && (
                <button
                  type="button"
                  onClick={() =>
                    updateSite((p) => ({
                      ...p,
                      faq: {
                        ...p.faq,
                        items: [
                          ...p.faq.items,
                          {
                            id: `faq-${Date.now()}`,
                            question: 'New question?',
                            answer: 'Write a clear answer for your clients.',
                          },
                        ],
                      },
                    }))
                  }
                  className="inline-flex items-center gap-1.5 rounded-md border bg-white px-3.5 py-2 text-sm font-semibold hover:opacity-90"
                  style={{ borderColor: theme.line, color: theme.wine }}
                >
                  <Plus className="h-4 w-4" />
                  Add question
                </button>
              )}
            </div>

            <div className="mt-7 max-w-[780px]">
              {siteData.faq.items.map((item, idx) =>
                isEditMode ? (
                  <div
                    key={item.id}
                    className="py-5"
                    style={{
                      borderTop: idx === 0 ? '1px solid #d9ccb9' : undefined,
                      borderBottom: '1px solid #d9ccb9',
                    }}
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1 space-y-2">
                        <InlineText
                          as="h3"
                          editable
                          value={item.question}
                          onChange={(val) =>
                            updateSite((p) => ({
                              ...p,
                              faq: {
                                ...p.faq,
                                items: p.faq.items.map((f) =>
                                  f.id === item.id ? { ...f, question: val } : f
                                ),
                              },
                            }))
                          }
                          className="text-[20px] font-semibold leading-[1.3]"
                        />
                        <InlineText
                          as="p"
                          multiline
                          editable
                          value={item.answer}
                          onChange={(val) =>
                            updateSite((p) => ({
                              ...p,
                              faq: {
                                ...p.faq,
                                items: p.faq.items.map((f) =>
                                  f.id === item.id ? { ...f, answer: val } : f
                                ),
                              },
                            }))
                          }
                          className="max-w-[62ch]"
                          style={{ color: theme.muted }}
                        />
                      </div>

                      {siteData.faq.items.length > 1 && (
                        <button
                          type="button"
                          onClick={() =>
                            updateSite((p) => ({
                              ...p,
                              faq: {
                                ...p.faq,
                                items: p.faq.items.filter(
                                  (f) => f.id !== item.id
                                ),
                              },
                            }))
                          }
                          aria-label={`Remove question: ${item.question}`}
                          className="rounded-md p-2 text-red-700/80 hover:bg-red-50 hover:text-red-800"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      )}
                    </div>
                  </div>
                ) : (
                  <details
                    key={item.id}
                    className="group"
                    style={{
                      borderTop: idx === 0 ? '1px solid #d9ccb9' : undefined,
                      borderBottom: '1px solid #d9ccb9',
                    }}
                  >
                    <summary className="font-serif-display flex cursor-pointer list-none items-center justify-between gap-4 py-5 text-[20px] font-semibold leading-[1.3]">
                      <span>{item.question}</span>
                      <span
                        aria-hidden="true"
                        className="text-2xl leading-none group-open:hidden"
                        style={{ color: theme.brass }}
                      >
                        +
                      </span>
                      <span
                        aria-hidden="true"
                        className="hidden text-2xl leading-none group-open:inline"
                        style={{ color: theme.brass }}
                      >
                        –
                      </span>
                    </summary>
                    <p
                      className="max-w-[62ch] pb-5"
                      style={{ color: theme.muted }}
                    >
                      {item.answer}
                    </p>
                  </details>
                )
              )}
            </div>
          </div>
        </section>

        {/* Contact & Enquiry Form Section */}
        <section id="contact" className="reveal-section px-[6%] py-16 sm:py-20">
          <div className="mx-auto grid max-w-[1180px] grid-cols-1 items-start gap-9 lg:grid-cols-2 lg:gap-16">
            <div>
              <InlineText
                as="h2"
                editable={isEditMode}
                value={siteData.contact.heading}
                onChange={(val) =>
                  updateSite((p) => ({
                    ...p,
                    contact: { ...p.contact, heading: val },
                  }))
                }
                className="text-balance text-[30px] font-semibold leading-[1.1] tracking-[-0.01em] sm:text-[42px]"
              />

              <InlineText
                as="p"
                multiline
                editable={isEditMode}
                value={siteData.contact.lead}
                onChange={(val) =>
                  updateSite((p) => ({
                    ...p,
                    contact: { ...p.contact, lead: val },
                  }))
                }
                className="mt-4 max-w-[50ch] text-lg"
                style={{ color: theme.muted }}
              />

              <div className="my-6 flex flex-wrap gap-3">
                <a
                  href={defaultWaHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="gloss-btn inline-flex items-center justify-center gap-2 rounded-lg px-5 py-3.5 text-[15px] font-semibold text-white whitespace-nowrap"
                  style={{ backgroundColor: theme.whatsapp }}
                >
                  <MessageCircle className="h-4 w-4 shrink-0" />
                  <InlineText
                    as="span"
                    editable={isEditMode}
                    darkSurface
                    value={siteData.contact.whatsappButtonLabel}
                    onChange={(val) =>
                      updateSite((p) => ({
                        ...p,
                        contact: { ...p.contact, whatsappButtonLabel: val },
                      }))
                    }
                  />
                </a>

                <a
                  href={telHref}
                  className="gloss-btn inline-flex items-center justify-center gap-2 rounded-lg px-5 py-3.5 text-[15px] font-semibold text-white whitespace-nowrap"
                  style={{ backgroundColor: theme.wine }}
                >
                  <Phone className="h-4 w-4 shrink-0" />
                  <InlineText
                    as="span"
                    editable={isEditMode}
                    darkSurface
                    value={siteData.contact.callButtonLabel}
                    onChange={(val) =>
                      updateSite((p) => ({
                        ...p,
                        contact: { ...p.contact, callButtonLabel: val },
                      }))
                    }
                  />
                </a>
              </div>

              <div className="space-y-1 text-[15px]" style={{ color: theme.muted }}>
                <p className="font-semibold" style={{ color: theme.ink }}>
                  {siteData.brand.name}
                </p>
                <InlineText
                  as="p"
                  editable={isEditMode}
                  value={siteData.contact.businessDetailsLine}
                  onChange={(val) =>
                    updateSite((p) => ({
                      ...p,
                      contact: { ...p.contact, businessDetailsLine: val },
                    }))
                  }
                />
                <p>{siteData.areas.places.join(', ')}</p>
              </div>
            </div>

            <form
              onSubmit={handleEnquirySubmit}
              className="glass-light rounded-2xl p-6 sm:p-8"
            >
              <InlineText
                as="h3"
                editable={isEditMode}
                value={siteData.contact.formTitle}
                onChange={(val) =>
                  updateSite((p) => ({
                    ...p,
                    contact: { ...p.contact, formTitle: val },
                  }))
                }
                className="mb-1.5 text-[22px] font-semibold"
              />

              <label
                htmlFor="enquiry-name"
                className="mt-4 mb-1.5 block text-sm font-semibold"
              >
                Your name
              </label>
              <input
                id="enquiry-name"
                name="name"
                required
                autoComplete="name"
                placeholder="Enter your name"
                value={formState.name}
                onChange={(e) =>
                  setFormState((s) => ({ ...s, name: e.target.value }))
                }
                className="w-full rounded-md border border-[#d6cbbb] bg-white px-3 py-3 text-base text-[#1d171b] focus:border-[#8a6122] focus:outline-none"
              />

              <label
                htmlFor="enquiry-phone"
                className="mt-4 mb-1.5 block text-sm font-semibold"
              >
                Phone or WhatsApp number
              </label>
              <input
                id="enquiry-phone"
                name="phone"
                type="tel"
                inputMode="tel"
                required
                autoComplete="tel"
                placeholder="Your contact number"
                value={formState.phone}
                onChange={(e) =>
                  setFormState((s) => ({ ...s, phone: e.target.value }))
                }
                className="w-full rounded-md border border-[#d6cbbb] bg-white px-3 py-3 text-base text-[#1d171b] focus:border-[#8a6122] focus:outline-none"
              />

              <label
                htmlFor="enquiry-event"
                className="mt-4 mb-1.5 block text-sm font-semibold"
              >
                Event type
              </label>
              <select
                id="enquiry-event"
                name="event"
                value={formState.event}
                onChange={(e) =>
                  setFormState((s) => ({ ...s, event: e.target.value }))
                }
                className="w-full rounded-md border border-[#d6cbbb] bg-white px-3 py-3 text-base text-[#1d171b] focus:border-[#8a6122] focus:outline-none"
              >
                {siteData.hero.eventChips.map((chip) => (
                  <option key={chip.id} value={chip.label}>
                    {chip.label}
                  </option>
                ))}
              </select>

              <label
                htmlFor="enquiry-place"
                className="mt-4 mb-1.5 block text-sm font-semibold"
              >
                Event town
              </label>
              <select
                id="enquiry-place"
                name="place"
                value={formState.place}
                onChange={(e) =>
                  setFormState((s) => ({ ...s, place: e.target.value }))
                }
                className="w-full rounded-md border border-[#d6cbbb] bg-white px-3 py-3 text-base text-[#1d171b] focus:border-[#8a6122] focus:outline-none"
              >
                {siteData.areas.places.map((p) => (
                  <option key={p} value={p}>
                    {p}
                  </option>
                ))}
                <option value="Other">Other</option>
              </select>

              <label
                htmlFor="enquiry-date"
                className="mt-4 mb-1.5 block text-sm font-semibold"
              >
                Event date
              </label>
              <input
                id="enquiry-date"
                name="date"
                type="date"
                min={todayIso}
                value={formState.date}
                onChange={(e) =>
                  setFormState((s) => ({ ...s, date: e.target.value }))
                }
                className="w-full rounded-md border border-[#d6cbbb] bg-white px-3 py-3 text-base text-[#1d171b] focus:border-[#8a6122] focus:outline-none"
              />

              <label
                htmlFor="enquiry-message"
                className="mt-4 mb-1.5 block text-sm font-semibold"
              >
                Venue, theme and other details
              </label>
              <textarea
                id="enquiry-message"
                name="message"
                placeholder="Venue name, colours you like, anything else..."
                value={formState.message}
                onChange={(e) =>
                  setFormState((s) => ({ ...s, message: e.target.value }))
                }
                className="min-h-[100px] w-full resize-y rounded-md border border-[#d6cbbb] bg-white px-3 py-3 text-base text-[#1d171b] focus:border-[#8a6122] focus:outline-none"
              />

              <button
                type="submit"
                className="gloss-btn mt-5 inline-flex w-full items-center justify-center gap-2 rounded-lg px-5 py-3.5 text-[15px] font-semibold text-white"
                style={{ backgroundColor: theme.whatsapp }}
              >
                <MessageCircle className="h-4 w-4 shrink-0" />
                {siteData.contact.submitButtonLabel}
              </button>

              <InlineText
                as="p"
                editable={isEditMode}
                value={siteData.contact.formHint}
                onChange={(val) =>
                  updateSite((p) => ({
                    ...p,
                    contact: { ...p.contact, formHint: val },
                  }))
                }
                className="mt-3.5 text-sm"
                style={{ color: theme.muted }}
              />
            </form>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer
        className="px-[6%] pt-12 pb-24 text-[#e6dacd] md:pb-10"
        style={{ backgroundColor: theme.night }}
      >
        <div className="mx-auto flex max-w-[1180px] flex-wrap justify-between gap-7">
          <div>
            <div className="font-serif-display text-[22px] font-semibold text-white">
              {siteData.brand.name}
            </div>
            <InlineText
              as="p"
              editable={isEditMode}
              darkSurface
              value={siteData.brand.tagline}
              onChange={(val) =>
                updateSite((p) => ({
                  ...p,
                  brand: { ...p.brand, tagline: val },
                }))
              }
              className="mt-1.5 text-[#b9a99b]"
            />
          </div>

          <nav
            aria-label="Footer"
            className="flex flex-wrap content-start gap-x-6 gap-y-2 text-[15px]"
          >
            <a href="#work" className="hover:text-[#c9a05a]">
              Our work
            </a>
            <a href="#services" className="hover:text-[#c9a05a]">
              Services
            </a>
            <a href="#areas" className="hover:text-[#c9a05a]">
              Areas
            </a>
            <a href="#faq" className="hover:text-[#c9a05a]">
              FAQ
            </a>
            <a href="#contact" className="hover:text-[#c9a05a]">
              Contact
            </a>
            <a href={telHref} className="tabular-nums hover:text-[#c9a05a]">
              {siteData.brand.phoneDisplay}
            </a>
          </nav>

          <p className="mt-2 w-full border-t border-white/10 pt-5 text-sm text-[#b9a99b]">
            © {new Date().getFullYear()} {siteData.footer.copyrightHolder}. All
            rights reserved.
          </p>
        </div>
      </footer>

      {/* Floating WhatsApp CTA (Desktop Preview) */}
      {!isEditMode && (
        <a
          href={defaultWaHref}
          target="_blank"
          rel="noopener noreferrer"
          className="gloss-btn fixed bottom-5 right-5 z-40 hidden items-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold text-white md:inline-flex"
          style={{ backgroundColor: theme.whatsapp }}
        >
          <MessageCircle className="h-4 w-4" />
          WhatsApp us
        </a>
      )}

      {/* Mobile Quick Contact Dock (Preview only, within 15% cap) */}
      {!isEditMode && (
        <div
          aria-label="Quick contact"
          className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-[1fr_1.3fr_1fr] gap-2 border-t bg-white p-2 md:hidden"
          style={{ borderColor: theme.line }}
        >
          <a
            href={telHref}
            className="inline-flex items-center justify-center gap-1.5 rounded-md py-2.5 text-xs font-semibold text-white"
            style={{ backgroundColor: theme.wine }}
          >
            <Phone className="h-3.5 w-3.5" />
            Call
          </a>
          <a
            href={defaultWaHref}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-1.5 rounded-md py-2.5 text-xs font-semibold text-white"
            style={{ backgroundColor: theme.whatsapp }}
          >
            <MessageCircle className="h-3.5 w-3.5" />
            WhatsApp
          </a>
          <a
            href="#contact"
            className="inline-flex items-center justify-center rounded-md py-2.5 text-xs font-semibold"
            style={{ backgroundColor: theme.gold, color: '#2a0f18' }}
          >
            Enquiry
          </a>
        </div>
      )}

      {/* Lightbox Modal */}
      <PortfolioLightbox
        stages={filteredStages}
        categories={siteData.work.categories}
        currentIndex={lightboxIndex}
        brandName={siteData.brand.name}
        whatsappNumber={siteData.brand.whatsappNumber}
        whatsappColor={theme.whatsapp}
        brokenIds={brokenImages}
        onClose={() => setLightboxIndex(null)}
        onNavigate={(nextIdx) => setLightboxIndex(nextIdx)}
      />

      {/* Add/Edit Stage Photo Modal */}
      <StageEditorModal
        isOpen={stageModalOpen}
        stage={editingStage}
        categories={siteData.work.categories}
        onClose={() => setStageModalOpen(false)}
        onSave={handleSaveStage}
        onDelete={handleDeleteStage}
      />

      {/* Brand, Theme & SEO Settings Drawer */}
      <SettingsDrawer
        isOpen={settingsOpen}
        data={siteData}
        onClose={() => setSettingsOpen(false)}
        onUpdate={updateSite}
      />

      {/* In-app Reset Confirmation Dialog */}
      {resetConfirmOpen && (
        <div
          className="fixed inset-0 z-[130] flex items-center justify-center bg-black/70 p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Reset portfolio confirmation"
        >
          <div className="w-full max-w-sm rounded-lg border border-[#e4d9c9] bg-[#faf6ef] p-6 text-[#1d171b] shadow-2xl">
            <h3 className="font-serif-display text-xl font-semibold">
              Reset to original?
            </h3>
            <p className="mt-2 text-sm text-[#625860]">
              This restores the original RVMK Event Management text, 20 stage
              entries, and colours. You can still use Undo right after.
            </p>
            <div className="mt-5 flex justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setResetConfirmOpen(false)}
                className="rounded-md border border-[#d6cbbb] bg-white px-4 py-2 text-sm font-medium hover:bg-[#f1e9dc]"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmReset}
                className="rounded-md bg-[#3b0f1c] px-4 py-2 text-sm font-semibold text-white hover:bg-[#55182b]"
              >
                Reset portfolio
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
