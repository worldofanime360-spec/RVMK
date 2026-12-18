import React, { useEffect, useState } from 'react';
import { Trash2, Upload, X } from 'lucide-react';
import { StageItem, StyleCategory } from '../types/portfolio';
import { readAndCompressImage } from '../utils/imageHelpers';

interface StageEditorModalProps {
  isOpen: boolean;
  stage: StageItem | null;
  categories: StyleCategory[];
  onClose: () => void;
  onSave: (stage: StageItem, isNew: boolean) => void;
  onDelete?: (id: string) => void;
}

export const StageEditorModal: React.FC<StageEditorModalProps> = ({
  isOpen,
  stage,
  categories,
  onClose,
  onSave,
  onDelete,
}) => {
  const isNew = !stage;
  const [alt, setAlt] = useState('');
  const [src, setSrc] = useState('');
  const [style, setStyle] = useState(categories[0]?.id || 'red');
  const [width, setWidth] = useState<number | undefined>(undefined);
  const [height, setHeight] = useState<number | undefined>(undefined);
  const [uploadError, setUploadError] = useState('');
  const [isUploading, setIsUploading] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    if (stage) {
      setAlt(stage.alt);
      setSrc(stage.src);
      setStyle(stage.style || categories[0]?.id || 'red');
      setWidth(stage.width);
      setHeight(stage.height);
    } else {
      setAlt('');
      setSrc('');
      setStyle(categories[0]?.id || 'red');
      setWidth(undefined);
      setHeight(undefined);
    }
    setUploadError('');
  }, [isOpen, stage, categories]);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadError('');
    setIsUploading(true);
    try {
      const result = await readAndCompressImage(file, 1400, 0.82);
      setSrc(result.dataUrl);
      setWidth(result.width);
      setHeight(result.height);
      if (!alt.trim()) {
        const cleanName = file.name.replace(/\.[^.]+$/, '').replace(/[-_]+/g, ' ');
        setAlt(cleanName);
      }
    } catch (err) {
      setUploadError(
        err instanceof Error ? err.message : 'Unable to process this image.'
      );
    } finally {
      setIsUploading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanAlt = alt.trim() || 'Wedding stage decoration';
    const cleanSrc = src.trim() || 'assets/stage-new.jpg';
    const nextStage: StageItem = {
      id: stage?.id || `stage-${Date.now()}`,
      src: cleanSrc,
      alt: cleanAlt,
      style,
      width,
      height,
    };
    onSave(nextStage, isNew);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-[120] flex items-center justify-center bg-black/75 p-4"
      role="dialog"
      aria-modal="true"
      aria-label={isNew ? 'Add stage design' : 'Edit stage design'}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-lg rounded-lg border border-[#e4d9c9] bg-[#faf6ef] p-6 text-[#1d171b] shadow-2xl">
        <div className="flex items-center justify-between border-b border-[#e4d9c9] pb-3.5">
          <h3 className="font-serif-display text-xl font-semibold">
            {isNew ? 'Add stage photo' : 'Edit stage photo'}
          </h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="flex h-9 w-9 items-center justify-center rounded-md border border-[#e4d9c9] bg-white text-[#1d171b] hover:bg-[#f1e9dc]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div>
            <label className="block text-sm font-semibold text-[#1d171b]">
              Upload photo from device
            </label>
            <label className="mt-1.5 flex cursor-pointer items-center justify-center gap-2 rounded-md border border-dashed border-[#8a6122] bg-white px-4 py-3 text-sm font-medium text-[#3b0f1c] transition-colors hover:bg-[#f1e9dc]/60">
              <Upload className="h-4 w-4" />
              <span>{isUploading ? 'Processing photo...' : 'Choose image file'}</span>
              <input
                type="file"
                accept="image/*"
                onChange={handleFileChange}
                className="sr-only"
              />
            </label>
            {uploadError && (
              <p className="mt-1.5 text-xs text-red-700">{uploadError}</p>
            )}
          </div>

          <div>
            <label
              htmlFor="stage-src"
              className="block text-sm font-semibold text-[#1d171b]"
            >
              Image path or URL
            </label>
            <input
              id="stage-src"
              type="text"
              value={src}
              onChange={(e) => setSrc(e.target.value)}
              placeholder="assets/stage-21.jpg or https://..."
              className="mt-1.5 w-full rounded-md border border-[#d6cbbb] bg-white px-3 py-2.5 text-sm text-[#1d171b] focus:border-[#8a6122] focus:outline-none"
            />
            <p className="mt-1 text-xs text-[#625860]">
              Keep relative paths like <code>assets/stage-16.jpg</code> or upload an
              image directly.
            </p>
          </div>

          <div>
            <label
              htmlFor="stage-alt"
              className="block text-sm font-semibold text-[#1d171b]"
            >
              Stage description (caption)
            </label>
            <input
              id="stage-alt"
              type="text"
              required
              value={alt}
              onChange={(e) => setAlt(e.target.value)}
              placeholder="e.g. Red rose wall wedding stage with ivory fan backdrop"
              className="mt-1.5 w-full rounded-md border border-[#d6cbbb] bg-white px-3 py-2.5 text-sm text-[#1d171b] focus:border-[#8a6122] focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-[#1d171b]">
              Colour
            </label>
            <div className="mt-1.5 grid grid-cols-4 gap-2">
              {categories.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => setStyle(c.id)}
                  aria-pressed={style === c.id}
                  className={`rounded-md border px-3 py-2 text-sm font-medium transition-colors ${
                    style === c.id
                      ? 'border-[#3b0f1c] bg-[#3b0f1c] text-white'
                      : 'border-[#d6cbbb] bg-white text-[#1d171b] hover:bg-[#f1e9dc]'
                  }`}
                >
                  {c.label}
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center justify-between gap-3 border-t border-[#e4d9c9] pt-4">
            {!isNew && onDelete && stage ? (
              <button
                type="button"
                onClick={() => {
                  onDelete(stage.id);
                  onClose();
                }}
                className="inline-flex items-center gap-1.5 rounded-md border border-red-200 bg-red-50 px-3.5 py-2 text-sm font-medium text-red-800 hover:bg-red-100"
              >
                <Trash2 className="h-4 w-4" />
                Delete stage
              </button>
            ) : (
              <span />
            )}

            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={onClose}
                className="rounded-md border border-[#d6cbbb] bg-white px-4 py-2 text-sm font-medium text-[#1d171b] hover:bg-[#f1e9dc]"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-md bg-[#3b0f1c] px-4 py-2 text-sm font-semibold text-white hover:bg-[#55182b]"
              >
                {isNew ? 'Add stage' : 'Save changes'}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};
