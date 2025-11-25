import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'
import { authenticateRequest } from './lib/auth'

// Define which API routes need protection
const protectedApiRoutes = [
  '/api/process-invoice',
  '/api/invoices',
]

// Define which routes are public (no protection needed)
const publicRoutes = [
  '/api/health',
  '/auth/login',
  '/auth/signup',
  '/auth',
  '/login',
  '/register',
  '/test',
]

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl

  // Skip middleware for public routes
  if (publicRoutes.some(route => pathname.startsWith(route))) {
    return NextResponse.next()
  }

  // Only protect API routes with server-side authentication
  // Let client-side handle frontend route protection
  if (pathname.startsWith('/api')) {
    const needsProtection = protectedApiRoutes.some(route => pathname.startsWith(route))
    
    if (needsProtection) {
      const authResult = await authenticateRequest(request)
      
      if (!authResult.isAuthenticated) {
        return NextResponse.json(
          { 
            error: 'Unauthorized',
            message: authResult.error || 'Authentication required'
          },
          { status: 401 }
        )
      }

      // Add user context to headers for API routes
      const response = NextResponse.next()
      if (authResult.user) {
        response.headers.set('x-user-id', authResult.user.id)
        response.headers.set('x-user-email', authResult.user.email || '')
      }
      
      return response
    }
  }

  return NextResponse.next()
}

// Configure which routes this middleware runs on
export const config = {
  matcher: [
    '/api/:path*',
    '/((?!_next/static|_next/image|favicon.ico|public/).*)',
  ],
} 