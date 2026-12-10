'use client';

import { FormEvent, useEffect, useState } from 'react';
import Link from 'next/link';
import { GraduationCap } from 'lucide-react';
import { getSupabaseBrowserClient } from '@/lib/supabase/client';

export default function ResetPasswordPage() {
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [note, setNote] = useState('');
  const [checking, setChecking] = useState(true);
  const [ready, setReady] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let active = true;
    const supabase = getSupabaseBrowserClient();

    if (!supabase) {
      setError('Connected Mode is not configured on this deployment.');
      setChecking(false);
      return;
    }

    supabase.auth.getUser().then(({ data, error: sessionError }) => {
      if (!active) return;
      if (data.user) {
        setReady(true);
      } else if (sessionError?.name === 'AuthRetryableFetchError') {
        setError('Could not check the reset session. Check your connection and reload this page.');
      } else {
        setError('This password reset link is invalid or expired. Request a new one.');
      }
      setChecking(false);
    }).catch(() => {
      if (!active) return;
      setError('Could not check the reset session. Check your connection and reload this page.');
      setChecking(false);
    });

    return () => {
      active = false;
    };
  }, []);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError('');
    setNote('');

    if (password !== confirmPassword) {
      setError('The passwords do not match.');
      return;
    }

    if (password.length < 8) {
      setError('Use at least 8 characters.');
      return;
    }

    const supabase = getSupabaseBrowserClient();
    if (!supabase) {
      setError('Connected Mode is not configured on this deployment.');
      return;
    }

    setBusy(true);

    try {
      const { error: updateError } = await supabase.auth.updateUser({ password });
      if (updateError) {
        if (updateError.code === 'same_password' || updateError.code === 'weak_password') {
          setError('Choose a stronger password that is different from your current one.');
        } else if (updateError.status === 429) {
          setError('Too many attempts. Wait before trying to update your password again.');
        } else if (updateError.name === 'AuthRetryableFetchError') {
          setError('Could not reach the sign-in service. Check your connection and try again.');
        } else {
          setError('Could not update the password. Request a fresh link using Forgot password.');
        }
        return;
      }

      setNote('Password updated. Opening your workspace...');
      window.setTimeout(() => window.location.assign('/?mode=connected'), 900);
    } catch {
      setError('Could not reach the authentication service. Please try again.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="auth-page">
      <section className="auth-card" aria-labelledby="reset-heading">
        <div className="auth-brand">
          <span className="brandmark"><GraduationCap size={19} /></span>
          AcademyPilot AI
        </div>
        <h1 id="reset-heading">Choose a new password</h1>
        <p className="auth-sub">Use at least 8 characters for your AcademyPilot AI account.</p>

        {checking && <div className="auth-note" role="status">Checking your reset link...</div>}
        {error && <div className="auth-alert" role="alert">{error}</div>}
        {note && <div className="auth-note" role="status">{note}</div>}

        {ready && (
          <form onSubmit={submit}>
            <div className="field">
              <label htmlFor="new-password">New password</label>
              <input
                id="new-password"
                type="password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                autoComplete="new-password"
                required
                minLength={8}
                maxLength={72}
              />
            </div>
            <div className="field">
              <label htmlFor="confirm-password">Confirm password</label>
              <input
                id="confirm-password"
                type="password"
                value={confirmPassword}
                onChange={(event) => setConfirmPassword(event.target.value)}
                autoComplete="new-password"
                required
                minLength={8}
                maxLength={72}
              />
            </div>
            <button className="btn btn-primary auth-submit" type="submit" disabled={busy}>
              {busy ? 'Updating...' : 'Update password'}
            </button>
          </form>
        )}

        <div className="auth-switch">
          {error && !ready && <Link className="auth-link" href="/login?mode=reset">Request a new reset link</Link>}
          <Link className="auth-link" href="/login">Back to sign in</Link>
          <Link className="auth-link" href="/">Continue in demo</Link>
        </div>
      </section>
    </main>
  );
}
