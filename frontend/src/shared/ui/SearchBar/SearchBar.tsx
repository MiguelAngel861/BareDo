import { useEffect, useRef, useState } from 'preact/hooks';
import { isTypingTarget } from '@/shared/utils/dom.ts';
import { CloseIcon } from '../CloseIcon/index.ts';
import './SearchBar.css';

export interface SearchBarProps {
  id?: string;
  value?: string;
  placeholder?: string;
  ariaLabel?: string;
  debounceMs?: number;
  shortcutHint?: string;
  enableGlobalShortcut?: boolean;
  onSearch?: (query: string) => void;
}

export function SearchBar({
  id = 'global-search-bar',
  value,
  placeholder = 'Search tasks...',
  ariaLabel = 'Search tasks',
  debounceMs = 300,
  shortcutHint = '/',
  enableGlobalShortcut = true,
  onSearch,
}: SearchBarProps) {
  const [internalValue, setInternalValue] = useState<string>(value ?? '');
  const [isFocused, setIsFocused] = useState<boolean>(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const debounceTimerRef = useRef<number | null>(null);

  useEffect(() => {
    if (value !== undefined) {
      setInternalValue(value);
    }
  }, [value]);

  useEffect(() => {
    return () => {
      if (debounceTimerRef.current !== null) {
        window.clearTimeout(debounceTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (!enableGlobalShortcut) {
      return;
    }

    const handleGlobalKeyDown = (e: KeyboardEvent) => {
      if (e.key !== shortcutHint || isTypingTarget(e)) {
        return;
      }

      const isModalOpen = Boolean(
        document.querySelector('[role="dialog"], .modal-overlay, .base-modal-backdrop')
      );
      if (isModalOpen) {
        return;
      }

      e.preventDefault();
      inputRef.current?.focus();
      inputRef.current?.select();
    };

    window.addEventListener('keydown', handleGlobalKeyDown);
    return () => window.removeEventListener('keydown', handleGlobalKeyDown);
  }, [enableGlobalShortcut, shortcutHint]);

  const triggerSearch = (query: string) => {
    if (debounceTimerRef.current !== null) {
      window.clearTimeout(debounceTimerRef.current);
      debounceTimerRef.current = null;
    }
    onSearch?.(query);
  };

  const handleInput = (e: Event) => {
    const val = (e.target as HTMLInputElement).value;
    setInternalValue(val);

    if (debounceTimerRef.current !== null) {
      window.clearTimeout(debounceTimerRef.current);
    }

    debounceTimerRef.current = window.setTimeout(() => {
      onSearch?.(val.trim());
      debounceTimerRef.current = null;
    }, debounceMs);
  };

  const handleKeyDownInternal = (e: KeyboardEvent) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      triggerSearch(internalValue.trim());
    } else if (e.key === 'Escape') {
      e.preventDefault();
      e.stopPropagation();

      if (internalValue) {
        setInternalValue('');
        triggerSearch('');
      }
      inputRef.current?.blur();
    }
  };

  const handleClearClick = () => {
    setInternalValue('');
    triggerSearch('');
    inputRef.current?.focus();
  };

  const hasValue = internalValue.length > 0;

  return (
    <div class="search-bar-container" role="search" aria-label={ariaLabel}>
      <span class="search-bar-icon-wrap" aria-hidden="true">
        <svg class="search-bar-icon" viewBox="0 0 24 24" role="img" aria-label="Search icon">
          <title>Search</title>
          <circle cx="10.5" cy="10.5" r="7" />
          <line x1="16" y1="16" x2="21" y2="21" />
        </svg>
      </span>

      <input
        ref={inputRef}
        type="search"
        id={id}
        class="search-bar-input"
        value={internalValue}
        placeholder={placeholder}
        autoComplete="off"
        spellcheck={false}
        aria-label={ariaLabel}
        onInput={handleInput}
        onKeyDown={handleKeyDownInternal}
        onFocus={() => setIsFocused(true)}
        onBlur={() => setIsFocused(false)}
      />

      <div class="search-bar-actions">
        {hasValue && (
          <button
            type="button"
            class="search-bar-clear-btn"
            onClick={handleClearClick}
            aria-label="Clear search"
            title="Clear search (Esc)"
          >
            <CloseIcon size={12} strokeWidth={2.5} />
          </button>
        )}

        {shortcutHint && !hasValue && !isFocused && (
          <kbd class="search-bar-kbd" title={`Press ${shortcutHint} to search`}>
            {shortcutHint}
          </kbd>
        )}
      </div>
    </div>
  );
}
