"use client"

import { useState } from "react"
import Link from "next/link"
import { InvoiceUploader } from "@/components/invoice-uploader"
import { InvoiceViewer } from "@/components/invoice-viewer"
import { LoadingAnimation } from "@/components/loading-animation"
import { processInvoiceImage, type InvoiceResponse } from "@/services/invoice-service"
import { Button } from "@/components/ui/button"
import { RefreshCw, List, TestTube } from "lucide-react"
import { showInvoiceProcessed, showError, showProcessingInvoice, dismissToast } from "@/lib/toast"
import { ProtectedRoute } from "@/components/auth/protected-route"

function HomePage() {
  const [isLoading, setIsLoading] = useState(false)
  const [processedData, setProcessedData] = useState<InvoiceResponse | null>(null)

  const handleFileUpload = async (file: File) => {
    setIsLoading(true)
    
    // Show processing toast
    const processingToastId = showProcessingInvoice()

    try {
      // Make the real API call to your n8n service
      const data = await processInvoiceImage(file)
      setProcessedData(data)
      
      // Dismiss processing toast and show success
      dismissToast(processingToastId)
      showInvoiceProcessed()
    } catch (err) {
      console.error("Error processing invoice:", err)
      
      // Dismiss processing toast and show error
      dismissToast(processingToastId)
      
      const errorMessage = err instanceof Error
        ? err.message
        : "Failed to process the invoice. Please try again or check if your backend server is running."
      
      showError(errorMessage)
    } finally {
      setIsLoading(false)
    }
  }

  const handleReset = () => {
    setProcessedData(null)
  }

  return (
    <main className="container mx-auto py-8 px-4">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold">Invoice Processor</h1>
        <div className="flex gap-2">
          <Link href="/test">
            <Button variant="outline" size="sm">
              <TestTube className="h-4 w-4 mr-2" />
              Test Auth
            </Button>
          </Link>
          <Link href="/invoices">
            <Button variant="outline">
              <List className="h-4 w-4 mr-2" />
              View All Invoices
            </Button>
          </Link>
        </div>
      </div>

      {isLoading ? (
        <div className="space-y-4">
          <div className="text-center">
            <h2 className="text-xl font-semibold mb-2">Processing Your Invoice</h2>
            <p className="text-gray-600 mb-4">
              Please wait while we analyze your document...
            </p>
          </div>
          <LoadingAnimation />
        </div>
      ) : processedData ? (
        <>
          <div className="mb-6 flex gap-2">
            <Button
              onClick={handleReset}
              variant="outline"
              className="flex items-center gap-2"
            >
              <RefreshCw className="h-4 w-4" />
              Upload Another Invoice
            </Button>
          </div>
          <InvoiceViewer data={processedData} />
        </>
      ) : (
        <div className="space-y-4">
          <div className="p-4 bg-blue-50 border border-blue-200 rounded-md">
            <p className="text-blue-800">
              <strong>Ready to Process:</strong> Upload an invoice image to get started with automatic data extraction.
            </p>
          </div>
          <InvoiceUploader onFileUpload={handleFileUpload} />
        </div>
      )}
    </main>
  )
}

export default function Home() {
  return (
    <ProtectedRoute>
      <HomePage />
    </ProtectedRoute>
  )
}
