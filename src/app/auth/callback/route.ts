import type { EmailOtpType } from '@supabase/supabase-js';
import { NextResponse } from 'next/server';
import { getSupabaseServerClient } from '@/lib/supabase/server';

const RESET_PATH = '/auth/reset';

// Only allow same-origin relative paths to prevent open redirects (e.g. "//evil.com").
function safeNextPath(raw: string | null): string {
  if (!raw || !raw.startsWith('/') || raw.startsWith('//') || raw.startsWith('/\\')) {
    return '/dashboard';
  }
  return raw;
}

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get('code');
  const tokenHash = searchParams.get('token_hash');
  const type = searchParams.get('type') as EmailOtpType | null;
  const next = type === 'recovery' ? RESET_PATH : safeNextPath(searchParams.get('next'));
  const isReset = next === RESET_PATH;

  // Where to send the user when the link cannot be exchanged for a session.
  const failureUrl = isReset
    ? `${origin}/auth?error=reset_link_invalid`
    : `${origin}/auth?confirmed=1`;

  const supabase = await getSupabaseServerClient();

  if (code && supabase) {
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) {
      return NextResponse.redirect(`${origin}${next}`);
    }
    // Cross-browser email links lack the PKCE verifier cookie. For sign-up confirmation
    // Supabase has already verified the email, so prompt the user to sign in. For password
    // resets the link must be opened in the same browser that requested it.
    return NextResponse.redirect(failureUrl);
  }

  if (tokenHash && type && supabase) {
    const { error } = await supabase.auth.verifyOtp({
      type,
      token_hash: tokenHash,
    });
    if (!error) {
      return NextResponse.redirect(`${origin}${next}`);
    }
    return NextResponse.redirect(failureUrl);
  }

  return NextResponse.redirect(`${origin}/auth?error=oauth_callback_failed`);
}
