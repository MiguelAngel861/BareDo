import { fireEvent, render, screen } from '@testing-library/preact';
import { LocationProvider } from 'preact-iso';
import { describe, expect, it } from 'vitest';
import { LandingPage } from './LandingPage.tsx';

describe('LandingPage component', () => {
  it('supports click toggle, keyboard navigation, inline creation, and deletion inside demo sandbox', () => {
    render(
      <LocationProvider>
        <LandingPage />
      </LocationProvider>
    );

    const sandbox = screen.getByRole('region', {
      name: /Interactive BareDo Task Demo/i,
    });
    const getRows = () => sandbox.querySelectorAll('li.sandbox-task-row');

    // Move selection with j/k
    fireEvent.keyDown(sandbox, { key: 'j' });
    expect(getRows()[1]?.className).toContain('is-selected');

    fireEvent.keyDown(sandbox, { key: 'k' });
    expect(getRows()[0]?.className).toContain('is-selected');

    // Toggle completion with Space
    fireEvent.keyDown(sandbox, { key: ' ' });
    expect(getRows()[0]?.className).toContain('is-completed');

    // Create task inline with 'c'
    fireEvent.keyDown(sandbox, { key: 'c' });
    const input = screen.getByLabelText('New task title');
    fireEvent.input(input, { target: { value: 'Deploy release v2.0' } });
    fireEvent.submit(input.closest('form') as HTMLFormElement);
    expect(screen.getByText('Deploy release v2.0')).toBeInTheDocument();
    expect(screen.getByText('4 tasks')).toBeInTheDocument();

    // Delete newly created selected task with 'd'
    fireEvent.keyDown(sandbox, { key: 'd' });
    expect(screen.queryByText('Deploy release v2.0')).not.toBeInTheDocument();
    expect(screen.getByText('3 tasks')).toBeInTheDocument();
  });
});
