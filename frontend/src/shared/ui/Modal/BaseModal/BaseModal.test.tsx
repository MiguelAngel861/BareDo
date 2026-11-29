import { fireEvent, render, screen } from '@testing-library/preact';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { BaseModal } from './BaseModal.tsx';

describe('BaseModal', () => {
  beforeEach(() => {
    document.body.style.overflow = '';
  });
  it('does not render when isOpen is false', () => {
    render(
      <BaseModal isOpen={false} onClose={vi.fn()} title="Test Base Modal">
        <p>Base modal content</p>
      </BaseModal>
    );

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('renders content when open and sets aria-label', () => {
    render(
      <BaseModal isOpen={true} onClose={vi.fn()} title="Test Base Modal">
        <p>Base modal content</p>
      </BaseModal>
    );

    expect(screen.getByRole('dialog', { name: 'Test Base Modal' })).toBeInTheDocument();
    expect(screen.getByText('Base modal content')).toBeInTheDocument();
  });

  it('calls onClose when clicking overlay backdrop', () => {
    const handleClose = vi.fn();
    render(
      <BaseModal isOpen={true} onClose={handleClose} title="Backdrop Modal">
        <p>Inside content</p>
      </BaseModal>
    );

    const dialog = screen.getByRole('dialog');
    fireEvent.click(dialog);
    expect(handleClose).toHaveBeenCalledTimes(1);
  });

  it('does not call onClose when clicking modal container content', () => {
    const handleClose = vi.fn();
    render(
      <BaseModal isOpen={true} onClose={handleClose} title="Content Modal">
        <p>Inside content</p>
      </BaseModal>
    );

    fireEvent.click(screen.getByText('Inside content'));
    expect(handleClose).not.toHaveBeenCalled();
  });

  it('calls onClose when pressing Escape key', () => {
    const handleClose = vi.fn();
    render(
      <BaseModal isOpen={true} onClose={handleClose} title="Escape Modal">
        <p>Escape content</p>
      </BaseModal>
    );

    fireEvent.keyDown(window, { key: 'Escape' });
    expect(handleClose).toHaveBeenCalledTimes(1);
  });

  it('locks body scroll when open and restores it when closed', () => {
    document.body.style.overflow = '';
    const { unmount } = render(
      <BaseModal isOpen={true} onClose={vi.fn()} title="Scroll Lock Modal">
        <p>Scroll content</p>
      </BaseModal>
    );

    expect(document.body.style.overflow).toBe('hidden');

    unmount();
    expect(document.body.style.overflow).toBe('');
  });

  it('moves focus inside modal and traps Tab / Shift+Tab within modal elements', () => {
    render(
      <div>
        <button type="button">Outside Button</button>
        <BaseModal isOpen={true} onClose={vi.fn()} title="Trap Modal">
          <button type="button" data-autofocus="true">
            First
          </button>
          <button type="button">Last</button>
        </BaseModal>
      </div>
    );

    const firstBtn = screen.getByRole('button', { name: 'First' });
    const lastBtn = screen.getByRole('button', { name: 'Last' });

    expect(document.activeElement).toBe(firstBtn);

    // Shift+Tab from first wraps to last
    fireEvent.keyDown(window, { key: 'Tab', shiftKey: true });
    expect(document.activeElement).toBe(lastBtn);

    // Tab from last wraps to first
    fireEvent.keyDown(window, { key: 'Tab' });
    expect(document.activeElement).toBe(firstBtn);
  });

  it('only closes the topmost modal on Escape when modals are stacked', () => {
    const closeParent = vi.fn();
    const closeChild = vi.fn();

    render(
      <>
        <BaseModal isOpen={true} onClose={closeParent} title="Parent Modal">
          <p>Parent</p>
        </BaseModal>
        <BaseModal isOpen={true} onClose={closeChild} title="Child Modal">
          <p>Child</p>
        </BaseModal>
      </>
    );

    fireEvent.keyDown(window, { key: 'Escape' });
    expect(closeChild).toHaveBeenCalledTimes(1);
    expect(closeParent).not.toHaveBeenCalled();
  });
});
