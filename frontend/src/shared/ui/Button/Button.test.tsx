import { fireEvent, render, screen } from '@testing-library/preact';
import { describe, expect, it, vi } from 'vitest';
import { Button } from './Button.tsx';

describe('Button Component', () => {
  it('is disabled and sets aria-busy when isLoading is true', () => {
    const handleClick = vi.fn();
    render(
      <Button isLoading={true} onClick={handleClick}>
        Saving
      </Button>
    );
    const btn = screen.getByRole('button', { name: 'Saving' });
    expect(btn).toBeDisabled();
    expect(btn).toHaveAttribute('aria-busy', 'true');
    fireEvent.click(btn);
    expect(handleClick).not.toHaveBeenCalled();
  });
});
