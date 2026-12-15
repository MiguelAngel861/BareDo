import { fireEvent, render, screen, waitFor } from '@testing-library/preact';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import * as tagsState from '../../tags.state.ts';
import type { Tag } from '../../tags.types.ts';
import { ManageTagsModal } from './ManageTagsModal.tsx';

describe('ManageTagsModal', () => {
  const mockTags: Tag[] = [
    { tag_id: 1, name: 'work' },
    { tag_id: 2, name: 'home' },
  ];

  beforeEach(() => {
    vi.restoreAllMocks();
    tagsState.isManageTagsModalOpenSignal.value = true;
    tagsState.tagsSignal.value = [...mockTags];
    tagsState.tagsErrorSignal.value = null;
  });

  it('does not render when modal is closed', () => {
    tagsState.isManageTagsModalOpenSignal.value = false;
    render(<ManageTagsModal />);

    expect(screen.queryByText('Manage Tags')).not.toBeInTheDocument();
  });

  it('renders EmptyState when there are no tags', () => {
    tagsState.tagsSignal.value = [];
    render(<ManageTagsModal />);

    expect(screen.getByText('// NO TAGS FOUND')).toBeInTheDocument();
    expect(screen.getByText(/No tags created yet/i)).toBeInTheDocument();
  });

  it('renders load error state instead of empty state when fetchTags failed', () => {
    tagsState.tagsSignal.value = [];
    tagsState.tagsErrorSignal.value = 'Tags server down';
    render(<ManageTagsModal />);

    expect(screen.getByText('// FAILED TO LOAD TAGS')).toBeInTheDocument();
    expect(screen.getByText('Tags server down')).toBeInTheDocument();
    expect(screen.queryByText('// NO TAGS FOUND')).not.toBeInTheDocument();
  });

  it('renders list of tags cleanly without misleading per-page counts', () => {
    render(<ManageTagsModal />);

    expect(screen.getByText('Manage Tags')).toBeInTheDocument();
    expect(screen.getByText('#work')).toBeInTheDocument();
    expect(screen.getByText('#home')).toBeInTheDocument();
  });

  it('allows adding a new tag from the creation bar', async () => {
    const created: Tag = { tag_id: 3, name: 'urgent' };
    const createSpy = vi.spyOn(tagsState, 'findOrCreateTag').mockResolvedValue(created);

    render(<ManageTagsModal />);

    const input = screen.getByLabelText('New tag name') as HTMLInputElement;
    fireEvent.input(input, { target: { value: 'urgent' } });

    const addBtn = screen.getByRole('button', { name: /\+ add tag/i });
    fireEvent.click(addBtn);

    await waitFor(() => {
      expect(createSpy).toHaveBeenCalledWith('urgent');
      expect(input.value).toBe('');
    });
  });

  it('allows editing a tag inline', async () => {
    const updateSpy = vi.spyOn(tagsState, 'updateTagState').mockResolvedValue({
      tag_id: 1,
      name: 'office',
    });

    render(<ManageTagsModal />);

    const editBtn = screen.getByRole('button', { name: 'Edit tag work' });
    fireEvent.click(editBtn);

    const editInput = screen.getByLabelText('Edit tag work');
    fireEvent.input(editInput, { target: { value: 'office' } });

    const saveBtn = screen.getByRole('button', { name: 'Save' });
    fireEvent.click(saveBtn);

    await waitFor(() => {
      expect(updateSpy).toHaveBeenCalledWith(1, 'office');
      expect(screen.queryByRole('textbox', { name: 'Edit tag work' })).not.toBeInTheDocument();
    });
  });

  it('allows deleting a tag via ConfirmModal confirmation', async () => {
    const deleteSpy = vi.spyOn(tagsState, 'deleteTagState').mockResolvedValue(true);

    render(<ManageTagsModal />);

    const deleteBtn = screen.getByRole('button', { name: 'Delete tag work' });
    fireEvent.click(deleteBtn);

    expect(screen.getByText(/Are you sure you want to delete tag "#work"/i)).toBeInTheDocument();

    const confirmBtn = screen.getByRole('button', { name: 'Delete Tag' });
    fireEvent.click(confirmBtn);

    await waitFor(() => {
      expect(deleteSpy).toHaveBeenCalledWith(1);
      expect(
        screen.queryByText(/Are you sure you want to delete tag "#work"/i)
      ).not.toBeInTheDocument();
    });
  });

  it('supports j/k/e/d/c keyboard navigation and isolates Escape when editing a tag', () => {
    render(<ManageTagsModal />);

    // Navigate to second tag (#home) even with Caps Lock uppercase J and start editing with 'e'
    fireEvent.keyDown(window, { key: 'J' });
    fireEvent.keyDown(window, { key: 'e' });

    const editInput = screen.getByLabelText('Edit tag home');
    expect(editInput).toBeInTheDocument();

    // Pressing Escape in inline edit cancels edit without closing ManageTagsModal
    fireEvent.keyDown(editInput, { key: 'Escape' });
    expect(screen.queryByRole('textbox', { name: 'Edit tag home' })).not.toBeInTheDocument();
    expect(tagsState.isManageTagsModalOpenSignal.value).toBe(true);

    // Pressing 'c' focuses new tag input
    fireEvent.keyDown(window, { key: 'c' });
    expect(document.activeElement).toBe(screen.getByLabelText('New tag name'));
  });
});
