import React, { useEffect, useState } from 'react';
import { Download, Palette, Upload, X } from 'lucide-react';
import { THEME_PRESETS } from '../data/defaultSiteData';
import { PortfolioSiteData, ThemePalette } from '../types/portfolio';
import { readAndCompressImage } from '../utils/imageHelpers';

interface SettingsDrawerProps {
  isOpen: boolean;
  data: PortfolioSiteData;
  onClose: () => void;
  onUpdate: (next: PortfolioSiteData) => void;
}

const COLOR_FIELDS: Array<{ key: keyof ThemePalette; label: string }> = [
  { key: 'wine', label: 'Hero & Primary Brand' },
  { key: 'night', label: 'Gallery & Footer Dark' },
  { key: 'ivory', label: 'Page Background' },
  { key: 'sand', label: 'Alternating Sections' },
  { key: 'gold', label: 'Gold Highlight' },
  { key: 'brass', label: 'Brass Accent' },
  { key: 'whatsapp', label: 'WhatsApp Button' },
];

export const SettingsDrawer: React.FC<SettingsDrawerProps> = ({
  isOpen,
  data,
  onClose,
  onUpdate,
}) => {
  const [activeTab, setActiveTab] = useState<'brand' | 'theme' | 'seo'>('brand');
  const [importError, setImportError] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const res = await readAndCompressImage(file, 400, 0.9);
      onUpdate({
        ...data,
        brand: { ...data.brand, logoSrc: res.dataUrl },
      });
    } catch {
      // ignore invalid image
    }
  };

  const handleHeroImageUpload = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const res = await readAndCompressImage(file, 1600, 0.84);
      onUpdate({
        ...data,
        hero: { ...data.hero, imageSrc: res.dataUrl },
      });
    } catch {
      // ignore invalid image
    }
  };

  const handleExportJson = () => {
    const blob = new Blob([JSON.stringify(data, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'rvmk-portfolio-data.json';
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImportJson = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setImportError('');
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        if (!parsed?.brand?.name || !parsed?.work?.stages) {
          setImportError('Invalid portfolio JSON backup file.');
          return;
        }
        onUpdate(parsed);
      } catch {
        setImportError('Could not parse JSON file.');
      }
    };
    reader.readAsText(file);
  };

  return (
    <div
      className="fixed inset-0 z-[120] flex justify-end bg-black/60"
      role="dialog"
      aria-modal="true"
      aria-label="Site settings and theme"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="flex h-full w-full max-w-md flex-col border-l border-[#e4d9c9] bg-[#faf6ef] text-[#1d171b] shadow-2xl">
        <div className="flex items-center justify-between border-b border-[#e4d9c9] px-5 py-4">
          <h3 className="font-serif-display text-xl font-semibold">
            Site Settings
          </h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close settings"
            className="flex h-9 w-9 items-center justify-center rounded-md border border-[#e4d9c9] bg-white hover:bg-[#f1e9dc]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex border-b border-[#e4d9c9] bg-[#f1e9dc]/60 px-5 pt-2">
          {[
            { id: 'brand', label: 'Brand & Contact' },
            { id: 'theme', label: 'Colours' },
            { id: 'seo', label: 'SEO & Backup' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id as 'brand' | 'theme' | 'seo')}
              className={`border-b-2 px-3 py-2.5 text-sm font-medium whitespace-nowrap transition-colors ${
                activeTab === tab.id
                  ? 'border-[#3b0f1c] text-[#3b0f1c]'
                  : 'border-transparent text-[#625860] hover:text-[#1d171b]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-5 space-y-5">
          {activeTab === 'brand' && (
            <>
              <div>
                <label className="block text-sm font-semibold">Business name</label>
                <input
                  type="text"
                  value={data.brand.name}
                  onChange={(e) =>
                    onUpdate({
                      ...data,
                      brand: { ...data.brand, name: e.target.value },
                    })
                  }
                  className="mt-1.5 w-full rounded-md border border-[#d6cbbb] bg-white px-3 py-2 text-sm"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold">
                  Header fallback wordmark
                </label>
                <input
                  type="text"
                  value={data.brand.shortWordmark}
                  onChange={(e) =>
                    onUpdate({
                      ...data,
                      brand: { ...data.brand, shortWordmark: e.target.value },
                    })
                  }
                  className="mt-1.5 w-full rounded-md border border-[#d6cbbb] bg-white px-3 py-2 text-sm"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold">Logo image</label>
                <div className="mt-1.5 flex gap-2">
                  <input
                    type="text"
                    value={data.brand.logoSrc}
                    onChange={(e) =>
                      onUpdate({
                        ...data,
                        brand: { ...data.brand, logoSrc: e.target.value },
                      })
                    }
                    placeholder="assets/rvmk-logo.png"
                    className="flex-1 rounded-md border border-[#d6cbbb] bg-white px-3 py-2 text-sm"
                  />
                  <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-[#d6cbbb] bg-white px-3 py-2 text-sm font-medium hover:bg-[#f1e9dc]">
                    <Upload className="h-4 w-4" />
                    <span>Upload</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleLogoUpload}
                      className="sr-only"
                    />
                  </label>
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold">Hero photo</label>
                <div className="mt-1.5 flex gap-2">
                  <input
                    type="text"
                    value={data.hero.imageSrc}
                    onChange={(e) =>
                      onUpdate({
                        ...data,
                        hero: { ...data.hero, imageSrc: e.target.value },
                      })
                    }
                    placeholder="assets/stage-16.jpg"
                    className="flex-1 rounded-md border border-[#d6cbbb] bg-white px-3 py-2 text-sm"
                  />
                  <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-[#d6cbbb] bg-white px-3 py-2 text-sm font-medium hover:bg-[#f1e9dc]">
                    <Upload className="h-4 w-4" />
                    <span>Upload</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleHeroImageUpload}
                      className="sr-only"
                    />
                  </label>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-semibold">Phone display</label>
                  <input
                    type="text"
                    value={data.brand.phoneDisplay}
                    onChange={(e) =>
                      onUpdate({
                        ...data,
                        brand: { ...data.brand, phoneDisplay: e.target.value },
                      })
                    }
                    className="mt-1.5 w-full rounded-md border border-[#d6cbbb] bg-white px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold">Phone dial URI</label>
                  <input
                    type="text"
                    value={data.brand.phoneHref}
                    onChange={(e) =>
                      onUpdate({
                        ...data,
                        brand: { ...data.brand, phoneHref: e.target.value },
                      })
                    }
                    className="mt-1.5 w-full rounded-md border border-[#d6cbbb] bg-white px-3 py-2 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold">
                  WhatsApp number (with country code)
                </label>
                <input
                  type="text"
                  value={data.brand.whatsappNumber}
                  onChange={(e) =>
                    onUpdate({
                      ...data,
                      brand: { ...data.brand, whatsappNumber: e.target.value },
                    })
                  }
                  placeholder="917904082540"
                  className="mt-1.5 w-full rounded-md border border-[#d6cbbb] bg-white px-3 py-2 text-sm tabular-nums"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold">
                  Default WhatsApp greeting
                </label>
                <textarea
                  rows={2}
                  value={data.brand.whatsappDefaultGreeting}
                  onChange={(e) =>
                    onUpdate({
                      ...data,
                      brand: {
                        ...data.brand,
                        whatsappDefaultGreeting: e.target.value,
                      },
                    })
                  }
                  className="mt-1.5 w-full rounded-md border border-[#d6cbbb] bg-white px-3 py-2 text-sm"
                />
              </div>
            </>
          )}

          {activeTab === 'theme' && (
            <>
              <div>
                <p className="flex items-center gap-1.5 text-sm font-semibold">
                  <Palette className="h-4 w-4 text-[#8a6122]" />
                  Quick palette presets
                </p>
                <div className="mt-2.5 grid grid-cols-1 gap-2">
                  {THEME_PRESETS.map((preset) => (
                    <button
                      key={preset.name}
                      type="button"
                      onClick={() =>
                        onUpdate({ ...data, theme: { ...preset.theme } })
                      }
                      className="flex items-center justify-between rounded-md border border-[#d6cbbb] bg-white px-3 py-2.5 text-left text-sm font-medium hover:border-[#8a6122]"
                    >
                      <span>{preset.name}</span>
                      <span className="flex items-center gap-1">
                        {[
                          preset.theme.wine,
                          preset.theme.gold,
                          preset.theme.ivory,
                          preset.theme.night,
                        ].map((hex, i) => (
                          <span
                            key={i}
                            className="inline-block h-4 w-4 rounded-sm border border-black/15"
                            style={{ backgroundColor: hex }}
                          />
                        ))}
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="border-t border-[#e4d9c9] pt-4">
                <p className="mb-3 text-sm font-semibold">Custom colours</p>
                <div className="space-y-3">
                  {COLOR_FIELDS.map(({ key, label }) => (
                    <div
                      key={key}
                      className="flex items-center justify-between gap-3 rounded-md border border-[#e4d9c9] bg-white px-3 py-2"
                    >
                      <span className="text-sm">{label}</span>
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xs text-[#625860]">
                          {data.theme[key]}
                        </span>
                        <input
                          type="color"
                          value={data.theme[key]}
                          onChange={(e) =>
                            onUpdate({
                              ...data,
                              theme: { ...data.theme, [key]: e.target.value },
                            })
                          }
                          aria-label={label}
                          className="h-7 w-9 cursor-pointer rounded border border-[#d6cbbb] bg-transparent p-0"
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </>
          )}

          {activeTab === 'seo' && (
            <>
              <div>
                <label className="block text-sm font-semibold">
                  Browser page title (exported HTML)
                </label>
                <input
                  type="text"
                  value={data.seo.title}
                  onChange={(e) =>
                    onUpdate({
                      ...data,
                      seo: { ...data.seo, title: e.target.value },
                    })
                  }
                  className="mt-1.5 w-full rounded-md border border-[#d6cbbb] bg-white px-3 py-2 text-sm"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold">
                  Meta description (exported HTML)
                </label>
                <textarea
                  rows={3}
                  value={data.seo.description}
                  onChange={(e) =>
                    onUpdate({
                      ...data,
                      seo: { ...data.seo, description: e.target.value },
                    })
                  }
                  className="mt-1.5 w-full rounded-md border border-[#d6cbbb] bg-white px-3 py-2 text-sm"
                />
              </div>

              <div className="border-t border-[#e4d9c9] pt-4 space-y-3">
                <p className="text-sm font-semibold">JSON Backup</p>
                <p className="text-xs text-[#625860]">
                  Save a backup file of all your edited text, photos, and settings, or
                  restore a previous backup.
                </p>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={handleExportJson}
                    className="inline-flex items-center gap-1.5 rounded-md border border-[#d6cbbb] bg-white px-3.5 py-2 text-sm font-medium hover:bg-[#f1e9dc]"
                  >
                    <Download className="h-4 w-4" />
                    Download JSON
                  </button>
                  <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-[#d6cbbb] bg-white px-3.5 py-2 text-sm font-medium hover:bg-[#f1e9dc]">
                    <Upload className="h-4 w-4" />
                    Restore JSON
                    <input
                      type="file"
                      accept="application/json"
                      onChange={handleImportJson}
                      className="sr-only"
                    />
                  </label>
                </div>
                {importError && (
                  <p className="text-xs text-red-700">{importError}</p>
                )}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
