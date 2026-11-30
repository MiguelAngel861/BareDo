import { ErrorBoundary, LocationProvider, lazy, Route, Router } from 'preact-iso';
import { authSignal } from '@/slices/auth/index.ts';
import { AppLayout } from './layout/AppLayout.tsx';
import { AuthGuard } from './layout/AuthGuard.tsx';

const HomePage = lazy(() => import('@/pages/HomePage/index.ts').then((m) => m.HomePage));
const LandingPage = lazy(() => import('@/pages/LandingPage/index.ts').then((m) => m.LandingPage));
const LoginPage = lazy(() => import('@/pages/LoginPage/index.ts').then((m) => m.LoginPage));
const RegisterPage = lazy(() =>
  import('@/pages/RegisterPage/index.ts').then((m) => m.RegisterPage)
);
const NotFoundPage = lazy(() =>
  import('@/pages/NotFoundPage/index.ts').then((m) => m.NotFoundPage)
);

function RootRoute() {
  if (authSignal.value.isAuthenticated) {
    return <HomePage />;
  }
  return <LandingPage />;
}

function ProtectedHome() {
  return (
    <AuthGuard>
      <HomePage />
    </AuthGuard>
  );
}

export function App() {
  return (
    <LocationProvider>
      <AppLayout>
        <ErrorBoundary>
          <Router>
            <Route path="/" component={RootRoute} />
            <Route path="/tasks" component={ProtectedHome} />
            <Route path="/landing" component={LandingPage} />
            <Route path="/login" component={LoginPage} />
            <Route path="/register" component={RegisterPage} />
            <Route default component={NotFoundPage} />
          </Router>
        </ErrorBoundary>
      </AppLayout>
    </LocationProvider>
  );
}
