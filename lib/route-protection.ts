import { NextRequest, NextResponse } from 'next/server'
import { authenticateRequest, AuthResult } from './auth'

// Enhanced request with user context
export interface AuthenticatedRequest extends NextRequest {
  user?: {
    id: string
    email?: string
  }
}

// Higher-order function to protect API routes with user context
export function withAuth(
  handler: (request: AuthenticatedRequest, authResult: AuthResult) => Promise<NextResponse>
) {
  return async (request: NextRequest) => {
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

    // Add user context to request
    const authenticatedRequest = request as AuthenticatedRequest
    authenticatedRequest.user = authResult.user

    return handler(authenticatedRequest, authResult)
  }
}

// Custom authentication wrapper
export function withCustomAuth(
  customAuthCheck: (request: NextRequest) => Promise<boolean> | boolean,
  handler: (request: NextRequest) => Promise<NextResponse>
) {
  return async (request: NextRequest) => {
    const isValid = await customAuthCheck(request)
    
    if (!isValid) {
      return NextResponse.json(
        { 
          error: 'Unauthorized',
          message: 'Custom authentication failed'
        },
        { status: 401 }
      )
    }

    return handler(request)
  }
}

// Rate limiting wrapper
export function withRateLimit(
  handler: (request: NextRequest) => Promise<NextResponse>,
  maxRequests: number = 100,
  windowMs: number = 60000 // 1 minute
) {
  const requestCounts = new Map<string, { count: number; resetTime: number }>()

  return async (request: NextRequest) => {
    const clientIP = request.headers.get('x-forwarded-for') || 
                    request.headers.get('x-real-ip') || 
                    'unknown'
    const now = Date.now()
    
    const clientData = requestCounts.get(clientIP)
    
    if (!clientData || now > clientData.resetTime) {
      requestCounts.set(clientIP, { count: 1, resetTime: now + windowMs })
    } else {
      clientData.count++
      if (clientData.count > maxRequests) {
        return NextResponse.json(
          { 
            error: 'Too Many Requests',
            message: 'Rate limit exceeded'
          },
          { status: 429 }
        )
      }
    }

    return handler(request)
  }
}

