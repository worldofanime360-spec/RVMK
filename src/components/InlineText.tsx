import React, { useEffect, useRef, useState } from 'react';

interface InlineTextProps {
  value: string;
  onChange: (nextValue: string) => void;
  editable: boolean;
  as?: 'h1' | 'h2' | 'h3' | 'p' | 'span' | 'div';
  multiline?: boolean;
  className?: string;
  style?: React.CSSProperties;
  placeholder?: string;
  darkSurface?: boolean;
  ariaLabel?: string;
}

export const InlineText: React.FC<InlineTextProps> = ({
  value,
  onChange,
  editable,
  as = 'span',
  multiline = false,
  className = '',
  style,
  placeholder = 'Click to edit...',
  darkSurface = false,
  ariaLabel,
}) => {
  const [isEditing, setIsEditing] = useState(false);
  const [draft, setDraft] = useState(value);
  const inputRef = useRef<HTMLInputElement | HTMLTextAreaElement | null>(null);

  useEffect(() => {
    if (!isEditing) {
      setDraft(value);
    }
  }, [value, isEditing]);

  useEffect(() => {
    if (isEditing && inputRef.current) {
      inputRef.current.focus();
      if (inputRef.current instanceof HTMLTextAreaElement) {
        inputRef.current.style.height = 'auto';
        inputRef.current.style.height = `${inputRef.current.scrollHeight}px`;
      }
    }
  }, [isEditing]);

  const commit = () => {
    setIsEditing(false);
    const trimmed = draft.trim();
    if (trimmed !== value) {
      onChange(trimmed || value);
    }
  };

  const cancel = () => {
    setDraft(value);
    setIsEditing(false);
  };

  if (!editable) {
    const Tag = as;
    return (
      <Tag className={className} style={style}>
        {value}
      </Tag>
    );
  }

  if (isEditing) {
    const sharedInputClass = `w-full rounded border px-2.5 py-1.5 outline-none transition-colors ${
      darkSurface
        ? 'border-[#c9a05a] bg-[#1e0911]/90 text-white placeholder:text-white/50'
        : 'border-[#8a6122] bg-white text-[#1d171b] placeholder:text-neutral-400'
    } ${className}`;

    if (multiline) {
      return (
        <textarea
          ref={(el) => {
            inputRef.current = el;
          }}
          value={draft}
          onChange={(e) => {
            setDraft(e.target.value);
            e.target.style.height = 'auto';
            e.target.style.height = `${e.target.scrollHeight}px`;
          }}
          onBlur={commit}
          onKeyDown={(e) => {
            if (e.key === 'Escape') {
              e.preventDefault();
              cancel();
            } else if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) {
              e.preventDefault();
              commit();
            }
          }}
          rows={2}
          aria-label={ariaLabel || 'Edit text'}
          className={sharedInputClass}
          style={{ ...style, resize: 'vertical' }}
          placeholder={placeholder}
        />
      );
    }

    return (
      <input
        ref={(el) => {
          inputRef.current = el;
        }}
        type="text"
        value={draft}
        onChange={(e) => setDraft(e.target.value)}
        onBlur={commit}
        onKeyDown={(e) => {
          if (e.key === 'Enter') {
            e.preventDefault();
            commit();
          } else if (e.key === 'Escape') {
            e.preventDefault();
            cancel();
          }
        }}
        aria-label={ariaLabel || 'Edit text'}
        className={sharedInputClass}
        style={style}
        placeholder={placeholder}
      />
    );
  }

  const Tag = as;
  const hoverRing = darkSurface
    ? 'hover:outline hover:outline-1 hover:outline-dashed hover:outline-[#c9a05a]/80 hover:bg-white/[0.04]'
    : 'hover:outline hover:outline-1 hover:outline-dashed hover:outline-[#8a6122]/75 hover:bg-black/[0.03]';

  return (
    <Tag
      role="button"
      tabIndex={0}
      title="Click to edit"
      onClick={(e: React.MouseEvent) => {
        e.stopPropagation();
        setIsEditing(true);
      }}
      onKeyDown={(e: React.KeyboardEvent) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          setIsEditing(true);
        }
      }}
      className={`${className} cursor-text rounded-sm px-1 -mx-1 transition-colors ${hoverRing}`}
      style={style}
    >
      {value || <span className="opacity-50">{placeholder}</span>}
    </Tag>
  );
};
