// API client utility for making authenticated requests with Supabase JWT

import { supabase } from './supabase'

export class ApiClient {
  private baseUrl: string

  constructor(baseUrl: string = '/api') {
    this.baseUrl = baseUrl
  }

  // Get current session token
  private async getAuthToken(): Promise<string | null> {
    const { data: { session } } = await supabase.auth.getSession()
    return session?.access_token || null
  }

  // Make authenticated GET request
  async get(endpoint: string, options: RequestInit = {}) {
    const token = await this.getAuthToken()
    const url = `${this.baseUrl}${endpoint}`
    
    const response = await fetch(url, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        ...(token && { 'Authorization': `Bearer ${token}` }),
        ...options.headers,
      },
      ...options,
    })

    if (!response.ok) {
      if (response.status === 401) {
        throw new Error('Authentication required')
      }
      throw new Error(`API request failed: ${response.status}`)
    }

    return response.json()
  }

  // Make authenticated POST request
  async post(endpoint: string, data?: any, options: RequestInit = {}) {
    const token = await this.getAuthToken()
    const url = `${this.baseUrl}${endpoint}`
    
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(token && { 'Authorization': `Bearer ${token}` }),
        ...options.headers,
      },
      body: data instanceof FormData ? data : JSON.stringify(data),
      ...options,
    })

    if (!response.ok) {
      if (response.status === 401) {
        throw new Error('Authentication required')
      }
      throw new Error(`API request failed: ${response.status}`)
    }

    return response.json()
  }

  // Make authenticated PUT request
  async put(endpoint: string, data?: any, options: RequestInit = {}) {
    const token = await this.getAuthToken()
    const url = `${this.baseUrl}${endpoint}`
    
    const response = await fetch(url, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        ...(token && { 'Authorization': `Bearer ${token}` }),
        ...options.headers,
      },
      body: data instanceof FormData ? data : JSON.stringify(data),
      ...options,
    })

    if (!response.ok) {
      if (response.status === 401) {
        throw new Error('Authentication required')
      }
      throw new Error(`API request failed: ${response.status}`)
    }

    return response.json()
  }

  // Make authenticated DELETE request
  async delete(endpoint: string, options: RequestInit = {}) {
    const token = await this.getAuthToken()
    const url = `${this.baseUrl}${endpoint}`
    
    const response = await fetch(url, {
      method: 'DELETE',
      headers: {
        'Content-Type': 'application/json',
        ...(token && { 'Authorization': `Bearer ${token}` }),
        ...options.headers,
      },
      ...options,
    })

    if (!response.ok) {
      if (response.status === 401) {
        throw new Error('Authentication required')
      }
      throw new Error(`API request failed: ${response.status}`)
    }

    return response.json()
  }
}

// Create a default API client instance
export const apiClient = new ApiClient()