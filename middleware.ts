import { NextResponse, type NextRequest } from 'next/server';
import { createServerClient, type CookieOptions } from '@supabase/ssr';

export async function middleware(request: NextRequest) {
  let response = NextResponse.next({ request });
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  const isAdminRoute = request.nextUrl.pathname.startsWith('/admin');
  const isAdminEntry = request.nextUrl.pathname.replace(/\/+$/, '') === '/admin';
  if (!isAdminRoute) return response;
  if (!url || !key) {
    return isAdminEntry ? response : NextResponse.redirect(new URL('/admin?error=unavailable', request.url));
  }
  const supabase = createServerClient(url, key, { cookies: { getAll: () => request.cookies.getAll(), setAll: (items: { name: string; value: string; options: CookieOptions }[]) => items.forEach(({ name, value, options }) => { request.cookies.set(name, value); response = NextResponse.next({ request }); response.cookies.set(name, value, options); }) } });
  const { data: { user } } = await supabase.auth.getUser();
  if (!user && !isAdminEntry) return NextResponse.redirect(new URL('/admin', request.url));
  if (user && !isAdminEntry) {
    const { data: admin } = await supabase.from('admin_users').select('user_id').eq('user_id', user.id).maybeSingle();
    if (!admin) return NextResponse.redirect(new URL('/admin?error=unauthorized', request.url));
  }
  return response;
}

export const config = { matcher: ['/admin/:path*'] };
