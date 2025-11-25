import { NextRequest } from 'next/server'
import { createServerSupabaseClient, getServerUser, isSupabaseConfigured } from './supabase'

// Enhanced authentication result
export interface AuthResult {
  isAuthenticated: boolean
  user?: {
    id: string
    email?: string
  }
  error?: string
}

// Supabase JWT token validation (for API requests with Authorization header)
export async function validateSupabaseJWT(request: NextRequest): Promise<AuthResult> {
  const authHeader = request.headers.get('authorization')
  
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return { 
      isAuthenticated: false, 
      error: 'No authorization header or invalid format' 
    }
  }

  const token = authHeader.substring(7)

  if (!isSupabaseConfigured) {
    return { 
      isAuthenticated: false, 
      error: 'Supabase not configured' 
    }
  }

  try {
    const { data: { user }, error } = await getServerUser(token)
    
    if (error || !user) {
      return { 
        isAuthenticated: false, 
        error: error?.message || 'Invalid token' 
      }
    }

    return {
      isAuthenticated: true,
      user: {
        id: user.id,
        email: user.email
      }
    }
  } catch (error) {
    return { 
      isAuthenticated: false, 
      error: 'Token validation failed' 
    }
  }
}

// Supabase session validation (for browser requests with cookies)
export async function validateSupabaseSession(request: NextRequest): Promise<AuthResult> {
  if (!isSupabaseConfigured) {
    return { 
      isAuthenticated: false, 
      error: 'Supabase not configured' 
    }
  }

  try {
    // Create server client that can read cookies
    const serverClient = createServerSupabaseClient()
    
    // Get session from cookies
    const { data: { session }, error } = await serverClient.auth.getSession()
    
    if (error || !session || !session.user) {
      return { 
        isAuthenticated: false, 
        error: error?.message || 'No valid session' 
      }
    }

    return {
      isAuthenticated: true,
      user: {
        id: session.user.id,
        email: session.user.email
      }
    }
  } catch (error) {
    return { 
      isAuthenticated: false, 
      error: 'Session validation failed' 
    }
  }
}

// Main authentication function
export async function authenticateRequest(request: NextRequest): Promise<AuthResult> {
  // For API routes, check Authorization header
  if (request.nextUrl.pathname.startsWith('/api')) {
    return await validateSupabaseJWT(request)
  }
  
  // For frontend routes, check session cookies
  return await validateSupabaseSession(request)
}

// Legacy function kept for compatibility during migration
export function isAuthenticated(request: NextRequest): boolean {
  // This will be removed once all files are updated
  return false
}

// Get user info from request (basic implementation)
export function getUserFromRequest(request: NextRequest): { userId?: string } {
  // Extract user info from headers or token
  const userId = request.headers.get('x-user-id')
  
  return {
    userId: userId || undefined
  }
} 