import { supabase } from '../supabase/client'

class ApiClient {
  async request(url, options = {}) {
    const session = await supabase.auth.getSession()
    const token = session.data.session?.access_token

    const config = {
      headers: {
        'Content-Type': 'application/json',
        ...(token && { Authorization: `Bearer ${token}` }),
        ...options.headers
      },
      ...options
    }

    const response = await fetch(url, config)
    
    if (!response.ok) {
      const error = await response.json()
      throw new Error(error.error || 'Request failed')
    }

    return response.json()
  }

  async post(url, data) {
    return this.request(url, {
      method: 'POST',
      body: JSON.stringify(data)
    })
  }

  async get(url) {
    return this.request(url, { method: 'GET' })
  }
}

export const apiClient = new ApiClient()