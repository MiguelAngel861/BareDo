import { fireEvent, render, screen, waitFor } from '@testing-library/preact';
import { LocationProvider } from 'preact-iso';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import * as authState from '../../auth.state.ts';
import { LoginForm } from './LoginForm.tsx';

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

describe('LoginForm component', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    mockRoute.mockClear();
  });

  it('prevents submission and shows validation errors when fields are invalid', () => {
    const loginSpy = vi.spyOn(authState, 'login');
    render(
      <LocationProvider>
        <LoginForm />
      </LocationProvider>
    );

    const form = document.getElementById('login-form');
    expect(form).not.toBeNull();
    if (form) {
      fireEvent.submit(form);
    }

    expect(loginSpy).not.toHaveBeenCalled();
    expect(screen.getByText('Username is required')).toBeInTheDocument();
    expect(screen.getByText('Password is required')).toBeInTheDocument();
  });

  it('trims username, calls login, and redirects to "/" on success', async () => {
    const loginSpy = vi.spyOn(authState, 'login').mockResolvedValueOnce(undefined);
    render(
      <LocationProvider>
        <LoginForm />
      </LocationProvider>
    );

    fireEvent.input(screen.getByLabelText(/^username$/i), { target: { value: '  alice  ' } });
    fireEvent.input(screen.getByLabelText(/^password$/i), { target: { value: 'Password123!' } });
    fireEvent.click(screen.getByRole('button', { name: /login/i }));

    await waitFor(() => {
      expect(loginSpy).toHaveBeenCalledWith('alice', 'Password123!');
      expect(mockRoute).toHaveBeenCalledWith('/');
    });
  });

  it('displays global error when login fails', async () => {
    vi.spyOn(authState, 'login').mockRejectedValueOnce(new Error('Invalid username or password'));
    render(
      <LocationProvider>
        <LoginForm />
      </LocationProvider>
    );

    fireEvent.input(screen.getByLabelText(/^username$/i), { target: { value: 'alice' } });
    fireEvent.input(screen.getByLabelText(/^password$/i), { target: { value: 'WrongPass1!' } });
    fireEvent.click(screen.getByRole('button', { name: /login/i }));

    await waitFor(() => {
      expect(screen.getByRole('alert')).toHaveTextContent('Invalid username or password');
    });
    expect(mockRoute).not.toHaveBeenCalled();
  });
});
