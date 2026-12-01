import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import {
  Mail,
  Lock,
  LogIn,
  Eye,
  EyeOff,
  ShieldCheck,
  AlertCircle,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import Input from '../../components/common/Input';
import Button from '../../components/common/Button';
import Card, { CardBody, CardHeader } from '../../components/common/Card';
import Modal from '../../components/common/Modal';
import GoogleSignInButton, { getGoogleAuthErrorMessage } from '../../components/auth/GoogleSignInButton';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';

export const LoginPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { currentUser, login, loginWithGoogle, resetPassword, isConfigured } = useAuth();
  const { showToast } = useToast();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [errors, setErrors] = useState({});
  const [isLoading, setIsLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [serverError, setServerError] = useState('');
  const [showEmailForm, setShowEmailForm] = useState(!isConfigured);

  // Forgot Password modal
  const [forgotPasswordOpen, setForgotPasswordOpen] = useState(false);
  const [resetEmail, setResetEmail] = useState('');
  const [resetLoading, setResetLoading] = useState(false);

  const queryRedirect = new URLSearchParams(location.search).get('redirect');
  const safeRedirect =
    queryRedirect && queryRedirect.startsWith('/') && !queryRedirect.startsWith('//')
      ? queryRedirect
      : null;
  const from = safeRedirect || location.state?.from?.pathname || '/dashboard';

  // Auto-redirect once signed in (covers returning from Google redirect auth as well)
  useEffect(() => {
    if (currentUser) {
      navigate(from, { replace: true });
    }
  }, [currentUser, from, navigate]);

  const handleGoogleSignIn = async () => {
    setServerError('');
    setGoogleLoading(true);
    try {
      const user = await loginWithGoogle();
      if (user) {
        showToast('Signed in with Google! Your purchased courses & notes are synced.', 'success');
        navigate(from, { replace: true });
      }
    } catch (err) {
      console.error('Google login error:', err);
      const message = getGoogleAuthErrorMessage(err);
      setServerError(message);
      showToast(message, 'error');
    } finally {
      setGoogleLoading(false);
    }
  };

  const validate = () => {
    const errs = {};
    if (!email.trim()) {
      errs.email = 'Email address is required';
    } else if (!/\S+@\S+\.\S+/.test(email)) {
      errs.email = 'Please enter a valid email address';
    }

    if (!password) {
      errs.password = 'Password is required';
    } else if (password.length < 6) {
      errs.password = 'Password must be at least 6 characters';
    }

    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setServerError('');
    if (!validate()) return;

    setIsLoading(true);
    try {
      await login(email, password);
      showToast('Signed in successfully!', 'success');
      navigate(from, { replace: true });
    } catch (err) {
      console.error('Login error:', err);
      let message = 'Failed to sign in. Please check your credentials.';
      if (err.code === 'auth/invalid-credential' || err.code === 'auth/wrong-password' || err.code === 'auth/user-not-found') {
        message = 'Invalid email or password. Please try again.';
      } else if (err.code === 'auth/too-many-requests') {
        message = 'Too many failed login attempts. Please try again later or reset password.';
      }
      setServerError(message);
      showToast(message, 'error');
    } finally {
      setIsLoading(false);
    }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    if (!resetEmail || !/\S+@\S+\.\S+/.test(resetEmail)) {
      showToast('Please enter a valid email address for password reset', 'error');
      return;
    }

    setResetLoading(true);
    try {
      await resetPassword(resetEmail);
      showToast('Password reset link sent! Check your email inbox.', 'success');
      setForgotPasswordOpen(false);
      setResetEmail('');
    } catch (err) {
      console.error('Password reset error:', err);
      showToast('Could not send reset email. Ensure the email is registered.', 'error');
    } finally {
      setResetLoading(false);
    }
  };

  // Demo fill helper for fast testing
  const fillCredentials = (demoType) => {
    setShowEmailForm(true);
    if (demoType === 'admin') {
      setEmail('admin@learnplatform.com');
      setPassword('admin123');
    } else {
      setEmail('student@example.com');
      setPassword('student123');
    }
    setErrors({});
    setServerError('');
  };

  return (
    <div className="max-w-md mx-auto px-4 py-12 sm:py-20">
      <Card className="shadow-lg">
        <CardHeader className="text-center space-y-1">
          <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center mx-auto mb-2">
            <LogIn className="w-5 h-5" />
          </div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
            Sign In to Your Account
          </h1>
          <p className="text-xs text-slate-500">
            Sign in with your Gmail to restore all your purchased notes and courses
          </p>
        </CardHeader>

        <CardBody className="space-y-5">
          {/* Status banner when Firebase credentials are not yet entered */}
          {!isConfigured && (
            <div className="p-3 bg-amber-50 border border-amber-200 rounded-lg text-xs text-amber-800 space-y-1">
              <strong>Local Development Mode</strong>
              <p>Firebase credentials are not yet added to <code className="font-mono font-bold">.env</code>. You can test Google demo login or click the demo shortcuts below.</p>
              <div className="pt-1.5 flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => fillCredentials('student')}
                  className="font-bold underline text-indigo-700 hover:text-indigo-900 cursor-pointer"
                >
                  Demo Student
                </button>
                <span>•</span>
                <button
                  type="button"
                  onClick={() => fillCredentials('admin')}
                  className="font-bold underline text-amber-800 hover:text-amber-950 cursor-pointer"
                >
                  Demo Admin
                </button>
              </div>
            </div>
          )}

          {serverError && (
            <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-xs text-red-700 flex items-start gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 text-red-600 mt-0.5" />
              <span>{serverError}</span>
            </div>
          )}

          {/* Primary 1-Click Google Sign-In */}
          <div className="space-y-2.5">
            <GoogleSignInButton
              onClick={handleGoogleSignIn}
              isLoading={googleLoading}
              disabled={isLoading}
              label="Continue with Google"
            />
            <p className="text-[11px] text-slate-500 flex items-center justify-center gap-1.5 text-center">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
              <span>Use the same Gmail anytime to access your purchased library</span>
            </p>
          </div>

          {/* Collapsible Email / Password Fallback */}
          <div className="pt-2 border-t border-slate-100">
            <button
              type="button"
              onClick={() => setShowEmailForm((prev) => !prev)}
              className="w-full flex items-center justify-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-slate-800 py-1 cursor-pointer"
            >
              <span>{showEmailForm ? 'Hide email & password sign in' : 'Or sign in with email & password'}</span>
              {showEmailForm ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
            </button>

            {showEmailForm && (
              <form onSubmit={handleSubmit} className="space-y-4 mt-4">
                <Input
                  label="Email Address"
                  type="email"
                  icon={Mail}
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (errors.email) setErrors((prev) => ({ ...prev, email: null }));
                  }}
                  error={errors.email}
                  required
                />

                <div className="space-y-1">
                  <div className="relative">
                    <Input
                      label="Password"
                      type={showPassword ? 'text' : 'password'}
                      icon={Lock}
                      placeholder="••••••••"
                      value={password}
                      onChange={(e) => {
                        setPassword(e.target.value);
                        if (errors.password) setErrors((prev) => ({ ...prev, password: null }));
                      }}
                      error={errors.password}
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-8 text-slate-400 hover:text-slate-600 transition-colors focus:outline-none"
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                <div className="flex items-center justify-between text-xs pt-1">
                  <label className="flex items-center gap-2 text-slate-600 cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={rememberMe}
                      onChange={(e) => setRememberMe(e.target.checked)}
                      className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                    />
                    <span>Remember me</span>
                  </label>

                  <button
                    type="button"
                    onClick={() => {
                      setResetEmail(email);
                      setForgotPasswordOpen(true);
                    }}
                    className="text-indigo-600 hover:text-indigo-800 font-medium cursor-pointer"
                  >
                    Forgot password?
                  </button>
                </div>

                <Button
                  type="submit"
                  variant="primary"
                  className="w-full mt-2 font-bold shadow-xs"
                  isLoading={isLoading}
                  icon={LogIn}
                >
                  Sign In with Email
                </Button>
              </form>
            )}
          </div>

          <div className="text-center text-xs text-slate-500 pt-3 border-t border-slate-100">
            New student?{' '}
            <Link to="/register" className="font-bold text-indigo-600 hover:text-indigo-800">
              Create account with Google
            </Link>
          </div>
        </CardBody>
      </Card>

      {/* Forgot Password Modal */}
      <Modal
        isOpen={forgotPasswordOpen}
        onClose={() => setForgotPasswordOpen(false)}
        title="Reset Password"
        subtitle="We will send a password reset email link to your address"
      >
        <form onSubmit={handleResetPassword} className="space-y-4">
          <Input
            label="Account Email"
            type="email"
            icon={Mail}
            placeholder="you@example.com"
            value={resetEmail}
            onChange={(e) => setResetEmail(e.target.value)}
            required
          />

          <div className="pt-2 flex justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setForgotPasswordOpen(false)}
            >
              Cancel
            </Button>
            <Button type="submit" size="sm" isLoading={resetLoading}>
              Send Reset Link
            </Button>
          </div>
        </form>
      </Modal>

    </div>
  );
};

export default LoginPage;
