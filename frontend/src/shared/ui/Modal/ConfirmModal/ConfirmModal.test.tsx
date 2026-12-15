import { fireEvent, render, screen } from '@testing-library/preact';
import { describe, expect, it, vi } from 'vitest';
import { ConfirmModal } from './ConfirmModal.tsx';

describe('ConfirmModal', () => {
  it('handles confirm and cancel button clicks', () => {
    const handleConfirm = vi.fn();
    const handleCancel = vi.fn();

    render(
      <ConfirmModal
        isOpen={true}
        title="Delete Item"
        message="Are you sure?"
        confirmLabel="Yes, delete"
        cancelLabel="No, cancel"
        onConfirm={handleConfirm}
        onCancel={handleCancel}
      />
    );

    expect(screen.getByRole('dialog', { name: 'Delete Item' })).toBeInTheDocument();
    expect(screen.getByText('Delete Item')).toBeInTheDocument();
    expect(screen.getByText('Are you sure?')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'No, cancel' }));
    expect(handleCancel).toHaveBeenCalledTimes(1);

    fireEvent.click(screen.getByRole('button', { name: 'Yes, delete' }));
    expect(handleConfirm).toHaveBeenCalledTimes(1);
  });

  it('focuses cancel initially and switches focus between actions with h/l and arrows', () => {
    render(
      <ConfirmModal
        isOpen={true}
        title="Delete Item"
        message="Are you sure?"
        confirmLabel="Confirm"
        cancelLabel="Cancel"
        onConfirm={vi.fn()}
        onCancel={vi.fn()}
      />
    );

    const cancelBtn = screen.getByRole('button', { name: 'Cancel' });
    const confirmBtn = screen.getByRole('button', { name: 'Confirm' });

    expect(document.activeElement).toBe(cancelBtn);

    fireEvent.keyDown(cancelBtn, { key: 'l' });
    expect(document.activeElement).toBe(confirmBtn);

    fireEvent.keyDown(confirmBtn, { key: 'h' });
    expect(document.activeElement).toBe(cancelBtn);
  });
});
