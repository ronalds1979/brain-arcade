import type { EmailOtpType } from '@supabase/supabase-js';
import { NextResponse } from 'next/server';
import { getSupabaseServerClient } from '@/lib/supabase/server';

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get('code');
  const tokenHash = searchParams.get('token_hash');
  const type = searchParams.get('type') as EmailOtpType | null;
  const next = searchParams.get('next') ?? '/dashboard';

  const supabase = await getSupabaseServerClient();

  if (code && supabase) {
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) {
      return NextResponse.redirect(`${origin}${next}`);
    }
    // Cross-browser email confirmation links lack the PKCE verifier cookie even though
    // Supabase has already verified the user's email address; prompt them to sign in.
    return NextResponse.redirect(`${origin}/auth?confirmed=1`);
  }

  if (tokenHash && type && supabase) {
    const { error } = await supabase.auth.verifyOtp({
      type,
      token_hash: tokenHash,
    });
    if (!error) {
      return NextResponse.redirect(`${origin}${next}`);
    }
    return NextResponse.redirect(`${origin}/auth?confirmed=1`);
  }

  return NextResponse.redirect(`${origin}/auth?error=oauth_callback_failed`);
}
