"use client"

import { AuthTest } from "@/components/auth-test"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { ArrowLeft } from "lucide-react"
import Link from "next/link"

export default function TestPage() {
  return (
    <main className="container mx-auto py-8 px-4">
      <div className="flex items-center gap-4 mb-6">
        <Link href="/">
          <Button variant="outline" size="sm">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Home
          </Button>
        </Link>
        <h1 className="text-3xl font-bold">Supabase Authentication Test</h1>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        {/* Authentication Test */}
        <AuthTest />

        {/* Environment Info */}
        <Card>
          <CardHeader>
            <CardTitle>Environment Information</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <h4 className="font-medium">Required Environment Variables:</h4>
              <div className="text-sm space-y-1">
                <div className="flex justify-between">
                  <span>NEXT_PUBLIC_SUPABASE_URL:</span>
                  <span className={process.env.NEXT_PUBLIC_SUPABASE_URL ? "text-green-600" : "text-red-600"}>
                    {process.env.NEXT_PUBLIC_SUPABASE_URL ? "✅ Set" : "❌ Missing"}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>NEXT_PUBLIC_SUPABASE_ANON_KEY:</span>
                  <span className={process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ? "text-green-600" : "text-red-600"}>
                    {process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ? "✅ Set" : "❌ Missing"}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>NEXT_PUBLIC_API_URL:</span>
                  <span className={process.env.NEXT_PUBLIC_API_URL ? "text-green-600" : "text-red-600"}>
                    {process.env.NEXT_PUBLIC_API_URL ? "✅ Set" : "❌ Missing"}
                  </span>
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <h4 className="font-medium">API Endpoints:</h4>
              <div className="text-sm space-y-1">
                <div className="flex justify-between">
                  <span>Health Check:</span>
                  <span className="text-blue-600">Public</span>
                </div>
                <div className="flex justify-between">
                  <span>Invoices:</span>
                  <span className="text-orange-600">Protected (JWT)</span>
                </div>
                <div className="flex justify-between">
                  <span>Process Invoice:</span>
                  <span className="text-orange-600">Protected (JWT)</span>
                </div>
              </div>
            </div>

            <div className="text-xs text-gray-500">
              <p>• Public routes don't require authentication</p>
              <p>• Protected routes require Supabase JWT token</p>
              <p>• Sign in to test authenticated endpoints</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Instructions */}
      <Card className="mt-6">
        <CardHeader>
          <CardTitle>Setup Instructions</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div>
              <h4 className="font-medium mb-2">1. Set Environment Variables</h4>
              <p className="text-sm text-gray-600 mb-2">
                Create a <code className="bg-gray-100 px-1 py-0.5 rounded">.env.local</code> file in your frontend directory:
              </p>
              <pre className="bg-gray-100 p-3 rounded text-xs overflow-x-auto">
{`# Supabase Configuration
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key

# n8n API URL for invoice processing
NEXT_PUBLIC_API_URL=your_n8n_webhook_url`}
              </pre>
            </div>

            <div>
              <h4 className="font-medium mb-2">2. Test Authentication</h4>
              <p className="text-sm text-gray-600">
                Sign up or sign in with your email and password. Once authenticated, you can test protected routes
                and access your personal invoices.
              </p>
            </div>

            <div>
              <h4 className="font-medium mb-2">3. Database Setup</h4>
              <p className="text-sm text-gray-600 mb-2">
                Make sure to enable Row Level Security (RLS) in your Supabase project:
              </p>
              <pre className="bg-gray-100 p-3 rounded text-xs overflow-x-auto">
{`-- Enable RLS on invoices table
ALTER TABLE invoices_md ENABLE ROW LEVEL SECURITY;

-- Policy for authenticated users
CREATE POLICY "Users can only see their own invoices" ON invoices_md
  FOR ALL USING (auth.uid() = user_id);`}
              </pre>
            </div>

            <div>
              <h4 className="font-medium mb-2">4. Troubleshooting</h4>
              <ul className="text-sm text-gray-600 space-y-1">
                <li>• Make sure your Supabase project is configured correctly</li>
                <li>• Verify that RLS policies are enabled on your database tables</li>
                <li>• Check the browser console for any error messages</li>
                <li>• Restart your development server after changing environment variables</li>
              </ul>
            </div>
          </div>
        </CardContent>
      </Card>
    </main>
  )
} 