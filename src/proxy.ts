import { auth } from '@/lib/auth'
import { NextResponse } from 'next/server'

export default auth((req) => {
  const isLoggedIn = !!req.auth
  const role = req.auth?.user?.role
  const pathname = req.nextUrl.pathname

  const isLoginPage = pathname === '/login'
  const isDashboard = pathname.startsWith('/dashboard')

  if (!isLoggedIn) {
    return NextResponse.redirect(new URL('/login', req.url))
  }

  if (isLoggedIn && isLoginPage) {
    return NextResponse.redirect(
      new URL(role === 'admin' ? '/dashboard' : '/', req.url)
    )
  }

  if (isDashboard && role !== 'admin') {
    return NextResponse.redirect(new URL('/', req.url))
  }
})

export const config = {
  matcher: ['/((?!api|_next/static|_next/image|favicon.ico|login|register).*)'],
}