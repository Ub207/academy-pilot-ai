import { NextResponse } from 'next/server';
import type { EmailOtpType } from '@supabase/supabase-js';
import { createSupabaseServerClient } from '@/lib/supabase/server';

const allowedTypes: EmailOtpType[] = ['signup', 'email', 'recovery', 'invite', 'email_change', 'magiclink'];

function safeNext(value: string | null, fallback = '/') {
  if (!value || !value.startsWith('/') || value.startsWith('//') || /[\\\u0000-\u001f]/.test(value)) return fallback;
  return value;
}

export async function GET(request: Request) {
  const url = new URL(request.url);
  const tokenHash = url.searchParams.get('token_hash');
  const code = url.searchParams.get('code');
  const type = url.searchParams.get('type');
  const next = safeNext(url.searchParams.get('next'), '/?mode=connected');
  const origin = url.origin;

  if ((!tokenHash && !code) || !type || !allowedTypes.includes(type as EmailOtpType)) {
    return NextResponse.redirect(new URL('/login?error=This authentication link is incomplete or expired. Request a new link and open the newest email.', origin));
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase) return NextResponse.redirect(new URL('/login?error=Connected Mode is not configured on this deployment.', origin));

  const { error } = tokenHash
    ? await supabase.auth.verifyOtp({ token_hash: tokenHash, type: type as EmailOtpType })
    : await supabase.auth.exchangeCodeForSession(code as string);
  if (error) {
    return NextResponse.redirect(new URL(`/login?error=${encodeURIComponent('This authentication link is invalid, expired, or already used. Request a new link.')}`, origin));
  }

  return NextResponse.redirect(new URL(type === 'recovery' ? '/reset-password' : next, origin));
}
