import { fireEvent, render, screen, waitFor } from '@testing-library/preact';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { tagsSignal } from '@/slices/tags/index.ts';
import { CommandPalette } from './CommandPalette.tsx';
import {
  closeCommandPalette,
  isCommandPaletteOpenSignal,
  openCommandPalette,
} from './command-palette.state.ts';

describe('CommandPalette component', () => {
  beforeEach(() => {
    closeCommandPalette();
    tagsSignal.value = [];
    vi.restoreAllMocks();
  });

  it('does not render dialog content when closed', () => {
    const { container } = render(<CommandPalette />);
    expect(container.querySelector('.command-palette-container')).not.toBeInTheDocument();
  });

  it('rebuilds commands when signals change after mount', async () => {
    openCommandPalette();
    render(<CommandPalette />);
    expect(screen.queryByText('Filter by: #devops')).not.toBeInTheDocument();

    // Simula tags cargados tras el mount: el memo debe recalcularse
    tagsSignal.value = [{ tag_id: 1, name: 'devops' }];
    await waitFor(() => expect(screen.getByText('Filter by: #devops')).toBeInTheDocument());
  });

  it('renders command list and search input when open', () => {
    openCommandPalette();
    render(<CommandPalette />);

    expect(screen.getByPlaceholderText('Type a command or search tasks...')).toBeInTheDocument();
    expect(screen.getByText('Create new task')).toBeInTheDocument();
    expect(screen.getByText('Clear all filters')).toBeInTheDocument();
    expect(screen.getByText('View keyboard shortcuts guide')).toBeInTheDocument();
  });

  it('filters command list dynamically based on input query', () => {
    openCommandPalette();
    render(<CommandPalette />);

    const input = screen.getByPlaceholderText('Type a command or search tasks...');
    fireEvent.input(input, { target: { value: 'clear' } });

    expect(screen.getByText('Clear all filters')).toBeInTheDocument();
    expect(screen.queryByText('Create new task')).not.toBeInTheDocument();
  });

  it('opens and closes via toggleCommandPalette or keyboard shortcut Ctrl+K', () => {
    render(<CommandPalette />);
    expect(isCommandPaletteOpenSignal.value).toBe(false);

    // Simulate global Ctrl+K
    fireEvent.keyDown(window, { key: 'k', ctrlKey: true });
    expect(isCommandPaletteOpenSignal.value).toBe(true);

    // Simulate second Ctrl+K to toggle close
    fireEvent.keyDown(window, { key: 'k', ctrlKey: true });
    expect(isCommandPaletteOpenSignal.value).toBe(false);
  });

  it('closes command palette when ESC / CLOSE ghost button is clicked', () => {
    openCommandPalette();
    render(<CommandPalette />);

    const closeBtn = screen.getByRole('button', { name: /cerrar paleta de comandos/i });
    expect(closeBtn).toBeInTheDocument();
    expect(closeBtn.textContent).toContain('ESC / CLOSE');

    fireEvent.click(closeBtn);
    expect(isCommandPaletteOpenSignal.value).toBe(false);
  });

  it('includes Open trash bin and navigates with Ctrl+J / Ctrl+P', () => {
    openCommandPalette();
    render(<CommandPalette />);

    expect(screen.getByText('Open trash bin')).toBeInTheDocument();

    const input = screen.getByPlaceholderText('Type a command or search tasks...');
    fireEvent.keyDown(input, { key: 'j', ctrlKey: true });
    const options = screen.getAllByRole('option');
    expect(options[1]).toHaveAttribute('aria-selected', 'true');

    fireEvent.keyDown(input, { key: 'p', ctrlKey: true });
    expect(options[0]).toHaveAttribute('aria-selected', 'true');
  });

  it('does not re-attach global keydown listener on signal updates while closed', () => {
    const addSpy = vi.spyOn(window, 'addEventListener');
    render(<CommandPalette />);

    const initialKeydownAdds = addSpy.mock.calls.filter(([evt]) => evt === 'keydown').length;
    expect(initialKeydownAdds).toBe(1);

    tagsSignal.value = [
      { tag_id: 1, name: 'one' },
      { tag_id: 2, name: 'two' },
    ];

    const afterSignalAdds = addSpy.mock.calls.filter(([evt]) => evt === 'keydown').length;
    expect(afterSignalAdds).toBe(1);
  });
});
