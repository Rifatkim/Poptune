import { NextRequest, NextResponse } from 'next/server';
import { createSupabaseServerClient } from '@/lib/supabase/server';

export async function GET(request: NextRequest) {
  const { searchParams, origin } = request.nextUrl;
  const code = searchParams.get('code');
  const rawNext = searchParams.get('next') ?? '/';
  const safeNext = rawNext.startsWith('/') && !rawNext.startsWith('//') ? rawNext : '/';

  if (code) {
    const supabase = await createSupabaseServerClient();
    if (supabase) {
      const { data, error } = await supabase.auth.exchangeCodeForSession(code);
      if (!error) {
        const user = data.user;
        const provider = user?.app_metadata?.provider;
        const providers = Array.isArray(user?.app_metadata?.providers)
          ? (user.app_metadata.providers as unknown[])
          : [];
        const isGoogle = provider === 'google' || providers.includes('google');
        const needsOnboarding = isGoogle && user?.user_metadata?.poptune_onboarded !== true;

        return NextResponse.redirect(`${origin}${needsOnboarding ? '/onboarding' : safeNext}`);
      }
    }
  }

  return NextResponse.redirect(`${origin}/login?error=auth_callback_failed`);
}
