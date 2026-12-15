import { render, screen } from '@testing-library/preact';
import { LocationProvider } from 'preact-iso';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { authSignal } from '@/slices/auth/index.ts';
import { AuthGuard } from './AuthGuard.tsx';

const mockRoute = vi.fn();

vi.mock('preact-iso', async () => {
  const actual = await vi.importActual<typeof import('preact-iso')>('preact-iso');
  return {
    ...actual,
    useLocation: () => ({
      ...actual.useLocation(),
      route: mockRoute,
    }),
  };
});

describe('AuthGuard component', () => {
  beforeEach(() => {
    mockRoute.mockClear();
    authSignal.value = {
      token: null,
      user: null,
      isAuthenticated: false,
      isLoading: false,
    };
  });

  it('renders children when user is authenticated', () => {
    authSignal.value = {
      token: 'valid-token',
      user: { user_id: '1', username: 'john', created_at: '2026-01-01' },
      isAuthenticated: true,
      isLoading: false,
    };

    render(
      <LocationProvider>
        <AuthGuard>
          <div>Protected Content</div>
        </AuthGuard>
      </LocationProvider>
    );

    expect(screen.getByText('Protected Content')).toBeInTheDocument();
    expect(mockRoute).not.toHaveBeenCalled();
  });

  it('blocks children and redirects to /login when user is not authenticated', () => {
    render(
      <LocationProvider>
        <AuthGuard>
          <div>Protected Content</div>
        </AuthGuard>
      </LocationProvider>
    );

    expect(screen.queryByText('Protected Content')).not.toBeInTheDocument();
    expect(mockRoute).toHaveBeenCalledWith('/login');
  });
});
