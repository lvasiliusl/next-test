import { auth } from '@/lib/auth'
import { NextResponse } from 'next/server'

export default auth((req) => {
  const isLoggedIn = !!req.auth
  const role = req.auth?.user?.role
  const pathname = req.nextUrl.pathname

  const isLoginPage = pathname === '/login'
  const isRegisterPage = pathname === '/register'
  const isDashboard = pathname.startsWith('/dashboard')
  const isLibrary = pathname.startsWith('/library')

  if (!isLoggedIn && (isDashboard || isLibrary)) {
    return NextResponse.redirect(new URL('/login', req.url))
  }

  if (isLoggedIn && (isLoginPage || isRegisterPage)) {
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