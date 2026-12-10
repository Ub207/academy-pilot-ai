'use client';

import { FormEvent, useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, GraduationCap } from 'lucide-react';
import { getSupabaseBrowserClient } from '@/lib/supabase/client';

type AuthMode = 'signin' | 'signup' | 'reset';

function authMessage(error: { code?: string; status?: number; name?: string }, fallback: string) {
  if (process.env.NODE_ENV === 'development') console.warn('Supabase authentication error', { code: error.code, status: error.status });
  if (error.code === 'email_not_confirmed') return 'Your email is not confirmed. Request a new confirmation link below.';
  if (error.code === 'invalid_credentials') return 'The email or password is incorrect.';
  if (error.code === 'over_email_send_rate_limit') return 'The email limit has been reached. Check your inbox and spam for the most recent email. Wait before requesting another.';
  if (error.status === 429) return 'Too many attempts. Wait a while before trying again.';
  if (error.code === 'email_address_not_authorized') return 'This service cannot send email to that address yet. Contact the academy administrator.';
  if (error.name === 'AuthRetryableFetchError' || error.status === 0) return 'Could not reach the sign-in service. Check your connection, then try again.';
  if (error.code === 'user_already_exists') return 'An account may already exist. Try signing in or resending confirmation.';
  if (error.code === 'unexpected_failure' || error.code === 'unexpected_audience') return 'The authentication service could not complete the request. Please try again later.';
  return fallback;
}

export default function LoginPage() {
  const [mode, setMode] = useState<AuthMode>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [academyName, setAcademyName] = useState('');
  const [error, setError] = useState('');
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false);
  const [configured, setConfigured] = useState(true);

  useEffect(() => {
    setConfigured(Boolean(getSupabaseBrowserClient()));
    const params = new URLSearchParams(window.location.search);
    if (params.get('mode') === 'reset') setMode('reset');
    const message = params.get('error');
    if (message) setError(message);
  }, []);

  function changeMode(next: AuthMode) {
    setMode(next);
    setError('');
    setNote('');
    setPassword('');
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError('');
    setNote('');

    const supabase = getSupabaseBrowserClient();
    if (!supabase) {
      setError('Connected Mode is not configured on this deployment.');
      return;
    }

    setBusy(true);

    try {
      if (mode === 'reset') {
        const { error: resetError } = await supabase.auth.resetPasswordForEmail(email, {
          redirectTo: `${window.location.origin}/auth/confirm?next=/reset-password`,
        });
        if (resetError) {
          setError(authMessage(resetError, 'Could not request a password reset. Check the email address and try again later.'));
          return;
        }
        setNote('Reset request accepted. If your address has an account, check your inbox and spam. Open the newest reset email in this browser profile.');
        return;
      }

      if (mode === 'signup') {
        const { data, error: signupError } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: {
              full_name: fullName.trim(),
              academy_name: academyName.trim() || 'My Academy',
            },
            emailRedirectTo: `${window.location.origin}/auth/confirm`,
          },
        });

        if (signupError) {
          setError(authMessage(signupError, 'Could not create the account. Check the details or try again later.'));
          return;
        }

        if (data.session) {
          window.location.assign('/?mode=connected');
          return;
        }

        setNote('Signup request accepted. Check your inbox and spam for confirmation. Open the newest email in this browser profile. If you already confirmed, sign in.');
        return;
      }

      const { error: signinError } = await supabase.auth.signInWithPassword({ email, password });
      if (signinError) {
        setError(authMessage(signinError, 'Sign-in is unavailable. Check your connection and try again.'));
        return;
      }
      window.location.assign('/?mode=connected');
    } catch {
      setError('Could not reach the authentication service. Please try again.');
    } finally {
      setBusy(false);
    }
  }

  async function resendConfirmation() {
    setError('');
    setNote('');
    if (!email.trim()) { setError('Enter your email address first.'); return; }
    const supabase = getSupabaseBrowserClient();
    if (!supabase) { setError('Connected Mode is not configured on this deployment.'); return; }
    setBusy(true);
    try {
      const { error: resendError } = await supabase.auth.resend({ type: 'signup', email: email.trim(), options: { emailRedirectTo: `${window.location.origin}/auth/confirm` } });
      if (resendError) { setError(authMessage(resendError, 'Could not send a confirmation email. Wait a moment and try again.')); return; }
      setNote('Confirmation request accepted. If confirmation is needed, check your inbox and spam. Open the newest email in this browser profile.');
    } catch { setError('Could not reach the authentication service. Please try again.'); }
    finally { setBusy(false); }
  }

  const heading = mode === 'signup' ? 'Create your academy' : mode === 'reset' ? 'Reset your password' : 'Welcome back';
  const subheading =
    mode === 'signup'
      ? 'Start a private workspace while keeping Demo Mode available.'
      : mode === 'reset'
        ? 'We will email you a secure reset link.'
        : 'Sign in to load your academy workspace.';

  return (
    <main className="auth-page">
      <section className="auth-card" aria-labelledby="auth-heading">
        <div className="auth-brand">
          <span className="brandmark"><GraduationCap size={19} /></span>
          AcademyPilot AI
        </div>
        <h1 id="auth-heading">{heading}</h1>
        <p className="auth-sub">{subheading}</p>

        {!configured && (
          <div className="auth-alert" role="alert">
            Connected Mode is not configured on this deployment. The public demo is still available.
          </div>
        )}
        {error && <div className="auth-alert" role="alert">{error}</div>}
        {note && <div className="auth-note" role="status">{note}</div>}

        {mode !== 'reset' && (
          <div className="auth-tabs" role="tablist" aria-label="Authentication">
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'signin'}
              className={mode === 'signin' ? 'active' : ''}
              onClick={() => changeMode('signin')}
            >
              Sign in
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'signup'}
              className={mode === 'signup' ? 'active' : ''}
              onClick={() => changeMode('signup')}
            >
              Create account
            </button>
          </div>
        )}

        <form onSubmit={submit}>
          {mode === 'signup' && (
            <>
              <div className="field">
                <label htmlFor="full-name">Your name</label>
                <input
                  id="full-name"
                  value={fullName}
                  onChange={(event) => setFullName(event.target.value)}
                  autoComplete="name"
                  required
                  maxLength={120}
                />
              </div>
              <div className="field">
                <label htmlFor="academy-name">Academy name</label>
                <input
                  id="academy-name"
                  value={academyName}
                  onChange={(event) => setAcademyName(event.target.value)}
                  autoComplete="organization"
                  maxLength={120}
                  placeholder="My Academy"
                />
              </div>
            </>
          )}

          <div className="field">
            <label htmlFor="email">Email</label>
            <input
              id="email"
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              autoComplete="email"
              required
              maxLength={254}
            />
          </div>

          {mode !== 'reset' && (
            <div className="field">
              <label htmlFor="password">Password</label>
              <input
                id="password"
                type="password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                autoComplete={mode === 'signup' ? 'new-password' : 'current-password'}
                required
                minLength={8}
                maxLength={72}
              />
            </div>
          )}

          <button className="btn btn-primary auth-submit" type="submit" disabled={busy || !configured}>
            {busy
              ? 'Please wait...'
              : mode === 'signup'
                ? 'Create account'
                : mode === 'reset'
                  ? 'Send reset link'
                  : 'Sign in'}
          </button>
        </form>

        <div className="auth-switch">
          {mode === 'signin' && <button type="button" className="auth-link" disabled={busy || !configured} onClick={resendConfirmation}>Resend confirmation email</button>}
          <button
            type="button"
            className="auth-link"
            onClick={() => changeMode(mode === 'reset' ? 'signin' : 'reset')}
          >
            {mode === 'reset' ? 'Back to sign in' : 'Forgot password?'}
          </button>
          <Link className="auth-link" href="/">
            <ArrowLeft size={13} /> Continue in demo
          </Link>
        </div>

        <p className="auth-footer">
          New users get a private academy and membership automatically after signup.
        </p>
      </section>
    </main>
  );
}
