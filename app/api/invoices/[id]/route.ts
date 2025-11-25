import { NextResponse } from 'next/server'
import { supabase } from "@/lib/supabase"
import { isSupabaseConfigured } from "@/lib/supabase"
import { getMockInvoices } from "@/data/mock-invoices"
import { withAuth, AuthenticatedRequest } from '@/lib/route-protection'

async function getInvoiceHandler(
  request: AuthenticatedRequest
) {
  const url = new URL(request.url)
  const pathSegments = url.pathname.split('/')
  const id = pathSegments[pathSegments.length - 1]

  if (!isSupabaseConfigured) {
    const mockInvoices = getMockInvoices()
    const invoice = mockInvoices.find((inv: { id: string }) => inv.id === id)
    return NextResponse.json(invoice || null)
  }

  try {
    let query = supabase
      .from("invoices_md")
      .select("*")
      .eq("id", id)

    // Filter by user_id when authenticated with Supabase JWT
    if (request.user?.id) {
      query = query.eq('user_id', request.user.id)
    }

    const { data, error } = await query.single()

    if (error) throw error

    return NextResponse.json(data)
  } catch (error) {
    console.error("Error fetching invoice:", error)
    return NextResponse.json(null, { status: 404 })
  }
}

export const GET = withAuth(getInvoiceHandler) 