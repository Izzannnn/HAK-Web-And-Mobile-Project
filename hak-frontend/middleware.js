import { NextResponse } from 'next/server';

export function middleware(request) {
  const token = request.cookies.get('token')?.value;
  const role = request.cookies.get('role')?.value;
  const pathname = request.nextUrl.pathname;

  // Belum login tapi coba akses halaman protected
  if (!token) {
    if (
      pathname.startsWith('/dashboard') ||
      pathname.startsWith('/laporan') ||
      pathname.startsWith('/profile') ||
      pathname.startsWith('/admin') ||
      pathname.startsWith('/superadmin')
    ) {
      return NextResponse.redirect(new URL('/login', request.url));
    }
  }

  if (token && role) {
    // Semua role tidak bisa akses landing page, login, register
    if (pathname === '/' || pathname === '/login' || pathname === '/register') {
      if (role === 'user') return NextResponse.redirect(new URL('/dashboard', request.url));
      if (role === 'admin') return NextResponse.redirect(new URL('/admin/dashboard', request.url));
      if (role === 'super_admin') return NextResponse.redirect(new URL('/admin/dashboard', request.url));
    }

    // Admin & super admin tidak bisa akses forum, statistik, tentang
    if (role === 'admin' || role === 'super_admin') {
      if (
        pathname === '/tentang' ||
        pathname === '/statistik' ||
        pathname === '/forum'
      ) {
        return NextResponse.redirect(new URL('/admin/dashboard', request.url));
      }
    }

    // User tidak bisa akses admin/superadmin
    if (role === 'user') {
      if (pathname.startsWith('/admin') || pathname.startsWith('/superadmin')) {
        return NextResponse.redirect(new URL('/dashboard', request.url));
      }
    }

    // Admin tidak bisa akses superadmin
    if (role === 'admin') {
      if (pathname.startsWith('/superadmin')) {
        return NextResponse.redirect(new URL('/admin/dashboard', request.url));
      }
    }

    // Admin & super admin tidak bisa akses dashboard user
    if (role === 'admin' || role === 'super_admin') {
      if (
        pathname.startsWith('/dashboard') ||
        pathname.startsWith('/laporan') ||
        pathname.startsWith('/profile')
      ) {
        return NextResponse.redirect(new URL('/admin/dashboard', request.url));
      }
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    '/',
    '/tentang',
    '/statistik',
    '/forum',
    '/dashboard/:path*',
    '/laporan/:path*',
    '/profile/:path*',
    '/admin/:path*',
    '/superadmin/:path*',
    '/login',
    '/register',
  ],
};