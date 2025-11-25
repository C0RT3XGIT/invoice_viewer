import { NextResponse } from 'next/server'
import { supabase } from "@/lib/supabase"
import { isSupabaseConfigured } from "@/lib/supabase"
import { getMockInvoices } from "@/data/mock-invoices"
import { withAuth, AuthenticatedRequest } from '@/lib/route-protection'

async function getInvoicesHandler(request: AuthenticatedRequest) {
  if (!isSupabaseConfigured) {
    return NextResponse.json(getMockInvoices())
  }

  try {
    let query = supabase
      .from("invoices_md")
      .select("*")
      .order("created_at", { ascending: false })

    // Filter by user_id when authenticated with Supabase JWT
    if (request.user?.id) {
      query = query.eq('user_id', request.user.id)
    }

    const { data, error } = await query

    if (error) throw error

    return NextResponse.json(data || [])
  } catch (error) {
    console.error("Error fetching invoices:", error)
    return NextResponse.json(getMockInvoices())
  }
}

// Export the protected handler
export const GET = withAuth(getInvoicesHandler) 