import { useEffect } from 'preact/hooks';
import { useLocation } from 'preact-iso';
import { useDocumentTitle } from '@/shared/hooks/index.ts';
import { authSignal } from '@/slices/auth/index.ts';
import { RegisterForm } from '@/slices/auth/ui/RegisterForm/index.ts';

export function RegisterPage() {
  useDocumentTitle('Create Account — BareDo');
  const location = useLocation();

  useEffect(() => {
    if (authSignal.value.isAuthenticated) {
      location.route('/');
    }
  }, [location]);

  return <RegisterForm />;
}
