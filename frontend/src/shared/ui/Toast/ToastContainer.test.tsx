import { act, fireEvent, render, screen } from '@testing-library/preact';
import { describe, expect, it, vi } from 'vitest';
import { ToastContainer } from './ToastContainer.tsx';
import { showToast, toastsSignal } from './toast.state.ts';

describe('ToastContainer component', () => {
  it('renders toast through showToast and removes it when close button is clicked', () => {
    vi.useFakeTimers();
    try {
      toastsSignal.value = [];
      render(<ToastContainer />);

      act(() => {
        showToast('Click to close', 'info');
      });

      expect(screen.getByText('Click to close')).toBeInTheDocument();

      const closeBtn = screen.getByRole('button', { name: /cerrar notificación/i });
      fireEvent.click(closeBtn);

      expect(screen.queryByText('Click to close')).not.toBeInTheDocument();
    } finally {
      vi.useRealTimers();
    }
  });
});
