import { useState } from 'preact/hooks';
import { useLocation } from 'preact-iso';
import { getErrorMessage } from '@/shared/api/errors/index.ts';
import { Button, InputField } from '@/shared/ui/index.ts';
import { login } from '../../auth.state.ts';
import { AuthCard } from '../AuthCard/index.ts';
import { validatePasswordField, validateUsernameField } from '../auth.validation.ts';
import { PasswordInput } from '../PasswordInput/index.ts';

export function LoginForm() {
  const location = useLocation();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [usernameError, setUsernameError] = useState<string | null>(null);
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const [globalError, setGlobalError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitText, setSubmitText] = useState('Login');

  const handleUsernameBlur = () => {
    setUsernameError(validateUsernameField(username));
  };

  const handlePasswordBlur = () => {
    setPasswordError(validatePasswordField(password, false));
  };

  const handleSubmit = async (e: Event) => {
    e.preventDefault();
    if (isSubmitting) {
      return;
    }
    setGlobalError(null);

    const uErr = validateUsernameField(username);
    const pErr = validatePasswordField(password, false);
    setUsernameError(uErr);
    setPasswordError(pErr);

    if (uErr || pErr) {
      return;
    }

    setIsSubmitting(true);
    setSubmitText('Logging in...');

    try {
      await login(username.trim(), password);
      location.route('/');
    } catch (err) {
      setGlobalError(getErrorMessage(err, 'Login failed'));
    } finally {
      setIsSubmitting(false);
      setSubmitText('Login');
    }
  };

  return (
    <AuthCard
      title="Login"
      footer={
        <>
          Don't have an account? <a href="/register">Register</a>
        </>
      }
    >
      <form id="login-form" onSubmit={handleSubmit}>
        <InputField
          id="username"
          name="username"
          label="Username"
          required={true}
          minLength={3}
          maxLength={50}
          autoComplete="username"
          placeholder="Enter your username"
          value={username}
          error={usernameError}
          onInput={(val) => setUsername(val)}
          onBlur={handleUsernameBlur}
        />

        <PasswordInput
          id="password"
          name="password"
          label="Password"
          required={true}
          minLength={8}
          maxLength={128}
          autoComplete="current-password"
          placeholder="Enter your password"
          value={password}
          error={passwordError}
          onInput={(val) => setPassword(val)}
          onBlur={handlePasswordBlur}
        />

        {globalError && (
          <div id="global-error" class="global-error" role="alert">
            {globalError}
          </div>
        )}

        <Button
          type="submit"
          id="submit-btn"
          variant="primary"
          size="lg"
          fullWidth={true}
          isLoading={isSubmitting}
        >
          {submitText}
        </Button>
      </form>
    </AuthCard>
  );
}
