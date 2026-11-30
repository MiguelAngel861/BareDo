import type { ComponentChildren } from 'preact';
import { useLayoutEffect, useRef } from 'preact/hooks';
import './BaseModal.css';

export interface BaseModalProps {
  isOpen: boolean;
  onClose: () => void;
  title?: string;
  ariaLabel?: string;
  className?: string;
  containerClassName?: string;
  children: ComponentChildren;
}

interface OpenModalEntry {
  id: symbol;
  container: HTMLElement;
}

const FOCUSABLE_SELECTOR = [
  'button:not([disabled])',
  '[href]',
  'input:not([disabled]):not([type="hidden"])',
  'select:not([disabled])',
  'textarea:not([disabled])',
  '[tabindex]:not([tabindex="-1"])',
].join(', ');

const openModalStack: OpenModalEntry[] = [];
let savedBodyOverflow = '';

function getFocusableElements(container: HTMLElement): HTMLElement[] {
  return Array.from(container.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)).filter(
    (el) => !el.hidden && el.getAttribute('aria-hidden') !== 'true'
  );
}

export function BaseModal({
  isOpen,
  onClose,
  title,
  ariaLabel,
  className = '',
  containerClassName = '',
  children,
}: BaseModalProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const previousFocus = useRef<HTMLElement | null>(null);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  useLayoutEffect(() => {
    const container = containerRef.current;
    if (!isOpen || !container) {
      return;
    }

    const modalId = Symbol('modal');
    previousFocus.current = document.activeElement as HTMLElement | null;

    if (openModalStack.length === 0) {
      savedBodyOverflow = document.body.style.overflow;
      document.body.style.overflow = 'hidden';
    }
    openModalStack.push({ id: modalId, container });

    // Move focus into the modal unless a child already grabbed it
    if (!container.contains(document.activeElement)) {
      const autoFocusEl = container.querySelector<HTMLElement>('[data-autofocus="true"]');
      (autoFocusEl ?? container).focus();
    }

    const handleKeyDown = (e: KeyboardEvent) => {
      if (openModalStack[openModalStack.length - 1]?.id !== modalId) {
        return;
      }

      if (e.key === 'Escape') {
        if (e.defaultPrevented) {
          return;
        }
        e.preventDefault();
        onCloseRef.current();
        return;
      }

      if (e.key === 'Tab') {
        const focusables = getFocusableElements(container);
        if (focusables.length === 0) {
          e.preventDefault();
          container.focus();
          return;
        }

        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        const active = document.activeElement as HTMLElement | null;

        if (!active || !container.contains(active) || active === container) {
          e.preventDefault();
          (e.shiftKey ? last : first)?.focus();
          return;
        }

        if (e.shiftKey && active === first) {
          e.preventDefault();
          last?.focus();
        } else if (!e.shiftKey && active === last) {
          e.preventDefault();
          first?.focus();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);

      const idx = openModalStack.findIndex((entry) => entry.id === modalId);
      if (idx !== -1) {
        openModalStack.splice(idx, 1);
      }

      if (openModalStack.length === 0) {
        document.body.style.overflow = savedBodyOverflow;
        if (previousFocus.current?.isConnected) {
          previousFocus.current.focus();
        }
      } else {
        const top = openModalStack[openModalStack.length - 1];
        if (top && !top.container.contains(document.activeElement)) {
          if (previousFocus.current?.isConnected && top.container.contains(previousFocus.current)) {
            previousFocus.current.focus();
          } else {
            top.container.focus();
          }
        }
      }
      previousFocus.current = null;
    };
  }, [isOpen]);

  if (!isOpen) {
    return null;
  }

  const label = ariaLabel || title;

  return (
    <div
      class={`modal-overlay ${className}`.trim()}
      role="dialog"
      aria-modal="true"
      aria-label={label}
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          onClose();
        }
      }}
    >
      <div class={`modal-container ${containerClassName}`.trim()} ref={containerRef} tabIndex={-1}>
        {children}
      </div>
    </div>
  );
}
