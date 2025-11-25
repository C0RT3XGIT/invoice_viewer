# Supabase JWT Authentication Guide

This guide explains how to use the Supabase JWT authentication system for protecting your Next.js API routes.

## 🔐 Authentication Overview

The application uses **Supabase Authentication** with JWT tokens for user management and API protection. This provides:

- User registration and login
- JWT token-based API authentication
- Row Level Security (RLS) for data isolation
- Automatic token refresh
- Secure session management

## 🛡️ Protection Methods

### 1. Middleware Protection (Recommended)

The `middleware.ts` file automatically protects all routes listed in `protectedRoutes`:

**Protected Routes:**

- `/api/process-invoice`
- `/api/invoices`
- `/invoices` (frontend route)

**Public Routes:**

- `/api/health`
- `/auth/*`

### 2. Route-Level Protection

Use the `withAuth` wrapper for individual route protection:

```typescript
import { withAuth, AuthenticatedRequest } from "@/lib/route-protection";

async function myHandler(request: AuthenticatedRequest) {
  // Your API logic here
  // Access user info via request.user.id and request.user.email
  return NextResponse.json({ data: "success", userId: request.user?.id });
}

export const GET = withAuth(myHandler);
export const POST = withAuth(myHandler);
```

## 🔑 Authentication Flow

### Frontend Authentication

Users authenticate through the Supabase client:

```typescript
import { useAuth } from "@/hooks/use-auth";

function MyComponent() {
  const { user, signIn, signUp, signOut } = useAuth();

  // Sign up
  await signUp("user@example.com", "password");

  // Sign in
  await signIn("user@example.com", "password");

  // Sign out
  await signOut();
}
```

### API Authentication

API requests automatically include JWT tokens:

```typescript
import { apiClient } from "@/lib/api-client";

// GET request with automatic JWT token
const invoices = await apiClient.get("/invoices");

// POST request with automatic JWT token
const result = await apiClient.post("/process-invoice", formData);
```

### Manual API Requests

For custom fetch requests, include the JWT token:

```bash
# Get user session token from Supabase
curl -H "Authorization: Bearer your-jwt-token" http://localhost:3000/api/invoices
```

## 🌍 Environment Variables

Configure your environment with these Supabase variables:

```bash
# Supabase Configuration
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key

# n8n API URL for invoice processing
NEXT_PUBLIC_API_URL=your_n8n_webhook_url
```

## 🗃️ Database Security

### Row Level Security (RLS)

Enable RLS policies to ensure data isolation:

```sql
-- Enable RLS on invoices table
ALTER TABLE invoices_md ENABLE ROW LEVEL SECURITY;

-- Policy for authenticated users to see only their invoices
CREATE POLICY "Users can only see their own invoices" ON invoices_md
  FOR ALL USING (auth.uid() = user_id);

-- Policy for authenticated users to insert invoices
CREATE POLICY "Users can insert their own invoices" ON invoices_md
  FOR INSERT WITH CHECK (auth.uid() = user_id);
```

### User Data Association

When creating new invoices, associate them with the authenticated user:

```typescript
async function createInvoice(request: AuthenticatedRequest) {
  const invoiceData = {
    // ... other fields
    user_id: request.user?.id, // Associate with authenticated user
  };

  const { data, error } = await supabase
    .from("invoices_md")
    .insert(invoiceData);
}
```

## 🔧 Configuration

### Adding New Protected Routes

Edit `middleware.ts`:

```typescript
const protectedRoutes = [
  "/api/process-invoice",
  "/api/invoices",
  "/api/new-protected-route", // Add new routes here
];
```

### Adding New Public Routes

```typescript
const publicRoutes = [
  "/api/health",
  "/api/public-endpoint", // Add new public routes here
];
```

## 🚨 Error Responses

When authentication fails, the API returns:

```json
{
  "error": "Unauthorized",
  "message": "Authentication required"
}
```

Status code: `401 Unauthorized`

## 📝 Complete Example

Here's a complete example of a protected API route:

```typescript
// app/api/my-protected-route/route.ts
import { NextResponse } from "next/server";
import { withAuth, AuthenticatedRequest } from "@/lib/route-protection";
import { supabase } from "@/lib/supabase";

async function protectedHandler(request: AuthenticatedRequest) {
  try {
    // Get user-specific data
    const { data, error } = await supabase
      .from("invoices_md")
      .select("*")
      .eq("user_id", request.user?.id) // Automatically filtered by user
      .order("created_at", { ascending: false });

    if (error) throw error;

    return NextResponse.json({
      data,
      user: request.user,
      message: "Success",
    });
  } catch (error) {
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

export const GET = withAuth(protectedHandler);
export const POST = withAuth(protectedHandler);
```

## 🔄 Testing

### Frontend Testing

1. Navigate to `/auth/login`
2. Sign up with email/password
3. Access protected routes like `/invoices`
4. Test API calls through the interface

### API Testing with curl

```bash
# First, get a JWT token by signing in through the frontend
# Then use it in your requests:

curl -H "Authorization: Bearer your-jwt-token" \
     http://localhost:3000/api/invoices

# Should return user's invoices only
```

### Test Page

Visit `/test` for a comprehensive authentication test interface that includes:

- User sign in/sign up
- Protected route testing
- Public route testing
- Environment variable validation

## 🛡️ Security Best Practices

1. **Always use HTTPS in production**
2. **Enable RLS policies on all user tables**
3. **Validate user input on both client and server**
4. **Use environment variables for sensitive configuration**
5. **Monitor authentication logs and errors**
6. **Implement rate limiting for sensitive endpoints**
7. **Keep Supabase client libraries updated**

## 🚀 Migration from API Keys

If migrating from the old API key system:

1. ✅ Remove all `x-api-key` headers
2. ✅ Remove `API_KEY` and `NEXT_PUBLIC_API_KEY` environment variables
3. ✅ Update API client to use JWT tokens
4. ✅ Replace authentication middleware
5. ✅ Update all API routes to use `withAuth`
6. ✅ Enable RLS policies in database
7. ✅ Test all authentication flows

## 📚 Additional Resources

- [Supabase Auth Documentation](https://supabase.com/docs/guides/auth)
- [Row Level Security Guide](https://supabase.com/docs/guides/auth/row-level-security)
- [Next.js Middleware Documentation](https://nextjs.org/docs/app/building-your-application/routing/middleware)
