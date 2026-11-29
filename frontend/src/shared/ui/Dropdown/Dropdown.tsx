import { useEffect, useRef, useState } from 'preact/hooks';
import './Dropdown.css';

export interface DropdownOption {
  value: string;
  label: string;
}

export interface DropdownProps {
  id?: string;
  options: DropdownOption[];
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  ariaLabel?: string;
  className?: string;
}

export function Dropdown({
  id,
  options,
  value,
  onChange,
  placeholder = 'Select...',
  ariaLabel,
  className = '',
}: DropdownProps) {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const optionRefs = useRef<Array<HTMLDivElement | null>>([]);

  const selectedOption = options.find((opt) => opt.value === value);
  const displayLabel = selectedOption ? selectedOption.label : placeholder;
  const isPlaceholder = !selectedOption || selectedOption.value === '';

  const focusOption = (index: number) => {
    if (options.length === 0) {
      return;
    }
    const clamped = ((index % options.length) + options.length) % options.length;
    optionRefs.current[clamped]?.focus();
  };

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) {
      return;
    }
    const selectedIdx = options.findIndex((opt) => opt.value === value);
    const frameId = requestAnimationFrame(() => {
      focusOption(Math.max(selectedIdx, 0));
    });
    return () => cancelAnimationFrame(frameId);
  }, [isOpen]);

  const closeAndReturnFocus = () => {
    setIsOpen(false);
    triggerRef.current?.focus();
  };

  const handleSelect = (optionValue: string) => {
    onChange(optionValue);
    closeAndReturnFocus();
  };

  const handleTriggerKeyDown = (e: KeyboardEvent) => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      if (!isOpen) {
        setIsOpen(true);
      } else {
        focusOption(e.key === 'ArrowDown' ? 0 : options.length - 1);
      }
    } else if (e.key === 'Escape' && isOpen) {
      e.preventDefault();
      e.stopPropagation();
      setIsOpen(false);
    }
  };

  const handleOptionKeyDown = (e: KeyboardEvent, idx: number, optionValue: string) => {
    const key = e.key.toLowerCase();
    if (key === 'enter' || key === ' ') {
      e.preventDefault();
      e.stopPropagation();
      handleSelect(optionValue);
    } else if (key === 'arrowdown' || key === 'j') {
      e.preventDefault();
      focusOption(idx + 1);
    } else if (key === 'arrowup' || key === 'k') {
      e.preventDefault();
      focusOption(idx - 1);
    } else if (key === 'home') {
      e.preventDefault();
      focusOption(0);
    } else if (key === 'end') {
      e.preventDefault();
      focusOption(options.length - 1);
    } else if (key === 'escape') {
      e.preventDefault();
      e.stopPropagation();
      closeAndReturnFocus();
    } else if (key === 'tab') {
      setIsOpen(false);
    }
  };

  return (
    <div ref={dropdownRef} id={id} class={`custom-dropdown ${className}`.trim()} data-value={value}>
      <button
        ref={triggerRef}
        type="button"
        class="dropdown-trigger"
        aria-expanded={isOpen}
        aria-haspopup="listbox"
        aria-label={ariaLabel}
        onClick={() => setIsOpen((prev) => !prev)}
        onKeyDown={handleTriggerKeyDown}
      >
        <span class={`dropdown-value ${isPlaceholder ? 'dropdown-value--placeholder' : ''}`.trim()}>
          {displayLabel}
        </span>
        <span class="dropdown-icon">▼</span>
      </button>

      {isOpen && (
        <div class="dropdown-options" role="listbox" tabIndex={-1} aria-label={ariaLabel}>
          {options.map((opt, idx) => {
            const isSelected = opt.value === value;
            return (
              <div
                key={opt.value}
                ref={(el) => {
                  optionRefs.current[idx] = el;
                }}
                class={`dropdown-option ${isSelected ? 'selected' : ''}`.trim()}
                data-value={opt.value}
                role="option"
                aria-selected={isSelected}
                tabIndex={0}
                onClick={() => handleSelect(opt.value)}
                onKeyDown={(e) => handleOptionKeyDown(e, idx, opt.value)}
              >
                {opt.label}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
