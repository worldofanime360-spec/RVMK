import React from 'react';
import {
  Download,
  Eye,
  Pencil,
  RotateCcw,
  SlidersHorizontal,
  Undo2,
} from 'lucide-react';

interface EditorToolbarProps {
  isEditMode: boolean;
  canUndo: boolean;
  hasCustomChanges: boolean;
  onToggleMode: (edit: boolean) => void;
  onUndo: () => void;
  onReset: () => void;
  onOpenSettings: () => void;
  onExportHtml: () => void;
}

export const EditorToolbar: React.FC<EditorToolbarProps> = ({
  isEditMode,
  canUndo,
  hasCustomChanges,
  onToggleMode,
  onUndo,
  onReset,
  onOpenSettings,
  onExportHtml,
}) => {
  return (
    <div
      className="sticky top-0 z-50 border-b border-white/10 bg-[#1d171b]/88 text-[#faf6ef] backdrop-blur-xl"
      style={{
        boxShadow: 'inset 0 -1px 0 rgba(255,255,255,0.06), 0 8px 24px -12px rgba(0,0,0,0.45)',
      }}
      role="region"
      aria-label="Portfolio editor controls"
    >
      <div className="mx-auto flex max-w-[1240px] items-center justify-between gap-3 px-4 py-2 sm:px-[6%]">
        <div className="flex items-center gap-2 sm:gap-3">
          <div
            className="flex items-center rounded-md bg-white/10 p-0.5"
            role="group"
            aria-label="View mode"
          >
            <button
              type="button"
              onClick={() => onToggleMode(true)}
              className={`inline-flex items-center gap-1.5 rounded px-2.5 py-1.5 text-xs font-semibold whitespace-nowrap transition-colors ${
                isEditMode
                  ? 'bg-[#c9a05a] text-[#240c15]'
                  : 'text-[#e5dacd] hover:text-white'
              }`}
            >
              <Pencil className="h-3.5 w-3.5" />
              Edit
            </button>
            <button
              type="button"
              onClick={() => onToggleMode(false)}
              className={`inline-flex items-center gap-1.5 rounded px-2.5 py-1.5 text-xs font-semibold whitespace-nowrap transition-colors ${
                !isEditMode
                  ? 'bg-[#c9a05a] text-[#240c15]'
                  : 'text-[#e5dacd] hover:text-white'
              }`}
            >
              <Eye className="h-3.5 w-3.5" />
              Preview
            </button>
          </div>

          <span className="hidden text-xs text-[#cbbba9] lg:inline">
            {isEditMode
              ? 'Click any headline, paragraph, list item, or photo to edit'
              : 'Viewing live visitor layout'}
          </span>
        </div>

        <div className="flex items-center gap-1.5 sm:gap-2">
          {canUndo && (
            <button
              type="button"
              onClick={onUndo}
              title="Undo last change"
              className="inline-flex items-center gap-1.5 rounded-md border border-white/15 bg-white/5 px-2.5 py-1.5 text-xs font-medium text-[#f4ece0] whitespace-nowrap hover:bg-white/15"
            >
              <Undo2 className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Undo</span>
            </button>
          )}

          {hasCustomChanges && (
            <button
              type="button"
              onClick={onReset}
              title="Reset to original template"
              className="inline-flex items-center gap-1.5 rounded-md border border-white/15 bg-white/5 px-2.5 py-1.5 text-xs font-medium text-[#f4ece0] whitespace-nowrap hover:bg-white/15"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span className="hidden md:inline">Reset</span>
            </button>
          )}

          <button
            type="button"
            onClick={onOpenSettings}
            className="inline-flex items-center gap-1.5 rounded-md border border-white/20 bg-white/10 px-2.5 py-1.5 text-xs font-medium text-white whitespace-nowrap hover:bg-white/20"
          >
            <SlidersHorizontal className="h-3.5 w-3.5" />
            <span>Settings</span>
          </button>

          <button
            type="button"
            onClick={onExportHtml}
            className="inline-flex items-center gap-1.5 rounded-md bg-[#1a8f4c] px-3 py-1.5 text-xs font-semibold text-white whitespace-nowrap transition-opacity hover:opacity-90"
          >
            <Download className="h-3.5 w-3.5" />
            <span>Export HTML</span>
          </button>
        </div>
      </div>
    </div>
  );
};
