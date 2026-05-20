import { NextRequest, NextResponse } from 'next/server';

// Route yang butuh login
const PROTECTED = ['/dashboard', '/cms'];
// Route yang tidak boleh diakses kalau sudah login
const AUTH_ONLY  = ['/login', '/signup'];

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const token = request.cookies.get('token')?.value;

  const isProtected = PROTECTED.some((p) => pathname.startsWith(p));
  const isAuthOnly  = AUTH_ONLY.some((p) => pathname.startsWith(p));

  // Belum login tapi mau akses dashboard/cms → redirect ke login
  if (isProtected && !token) {
    return NextResponse.redirect(new URL('/login', request.url));
  }

  // Sudah login tapi mau akses login/signup → redirect ke dashboard
  if (isAuthOnly && token) {
    return NextResponse.redirect(new URL('/dashboard', request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/dashboard/:path*', '/cms/:path*', '/login', '/signup'],
};
