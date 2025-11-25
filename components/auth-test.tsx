"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { apiClient } from "@/lib/api-client"
import { useAuth } from "@/hooks/use-auth"
import { LoginForm } from "@/components/auth/login-form"
import { showSuccess, showError, showInfo } from "@/lib/toast"

export function AuthTest() {
  const [isLoading, setIsLoading] = useState(false)
  const { user, loading, signOut } = useAuth()

  const testAuth = async () => {
    setIsLoading(true)

    try {
      // Test the invoices endpoint (protected)
      const invoices = await apiClient.get('/invoices')
      showSuccess(`Authentication successful! Found ${invoices.length} invoices.`)
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error'
      showError(`Authentication failed: ${errorMessage}`)
    } finally {
      setIsLoading(false)
    }
  }

  const testHealth = async () => {
    setIsLoading(true)

    try {
      // Test the health endpoint (public)
      const health = await fetch('/api/health').then(res => res.json())
      showInfo(`Health check successful: ${JSON.stringify(health)}`)
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error'
      showError(`Health check failed: ${errorMessage}`)
    } finally {
      setIsLoading(false)
    }
  }

  const handleSignOut = async () => {
    await signOut()
    showInfo("Successfully signed out")
  }

  if (loading) {
    return (
      <Card className="w-full max-w-md">
        <CardContent className="p-6">
          <div className="text-center">Loading authentication...</div>
        </CardContent>
      </Card>
    )
  }

  if (!user) {
    return (
      <div className="w-full max-w-md">
        <LoginForm onSuccess={() => showSuccess("Successfully signed in!")} />
      </div>
    )
  }

  return (
    <Card className="w-full max-w-md">
      <CardHeader>
        <CardTitle>Supabase Authentication Test</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="p-3 bg-green-100 rounded-md">
          <p className="text-sm text-green-800">
            ✅ Signed in as: {user.email}
          </p>
        </div>

        <div className="flex gap-2">
          <Button onClick={testAuth} disabled={isLoading}>
            Test Protected Route
          </Button>
          <Button onClick={testHealth} disabled={isLoading} variant="outline">
            Test Public Route
          </Button>
        </div>

        <Button onClick={handleSignOut} variant="destructive" className="w-full">
          Sign Out
        </Button>
        
        <div className="text-xs text-gray-500">
          <p>Protected routes require Supabase JWT authentication.</p>
          <p>Your invoices are automatically filtered by your user ID.</p>
        </div>
      </CardContent>
    </Card>
  )
} 