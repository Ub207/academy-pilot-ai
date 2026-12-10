import { NextResponse } from 'next/server';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import type { EmailOtpType } from '@supabase/supabase-js';

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get('code');
  const tokenHash = searchParams.get('token_hash');
  const type = searchParams.get('type');
  const nextParam = searchParams.get('next') || '/?mode=connected';
  const next = nextParam.startsWith('/') && !nextParam.startsWith('//') && !/[\\\u0000-\u001f]/.test(nextParam) ? nextParam : '/';

  if (code) return NextResponse.redirect(new URL('/login?error=This email link uses an old code-based flow. Request a new link after the Supabase email templates are updated to use token_hash.', origin));

  if (tokenHash && type && ['signup', 'email', 'recovery', 'invite', 'email_change', 'magiclink'].includes(type)) {
    const supabase = await createSupabaseServerClient();
    if (supabase) {
      const { error } = await supabase.auth.verifyOtp({ token_hash: tokenHash, type: type as EmailOtpType });
      if (!error) return NextResponse.redirect(new URL(type === 'recovery' ? '/reset-password' : next, origin));
    }
  }

  return NextResponse.redirect(
    `${origin}/login?error=${encodeURIComponent('This link is invalid, expired, or already used. Request a new link and open it in the same browser.')}`,
  );
}
