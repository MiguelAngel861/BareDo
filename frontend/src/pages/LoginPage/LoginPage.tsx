import { useEffect } from 'preact/hooks';
import { useLocation } from 'preact-iso';
import { useDocumentTitle } from '@/shared/hooks/index.ts';
import { authSignal } from '@/slices/auth/index.ts';
import { LoginForm } from '@/slices/auth/ui/LoginForm/index.ts';

export function LoginPage() {
  useDocumentTitle('Sign In — BareDo');
  const location = useLocation();

  useEffect(() => {
    if (authSignal.value.isAuthenticated) {
      location.route('/');
    }
  }, [location]);

  return <LoginForm />;
}
