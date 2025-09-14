import { supabase } from '../supabase/client'

export const requireAuth = (handler) => {
  return async (req, res) => {
    try {
      const token = req.headers.authorization?.replace('Bearer ', '')
      
      if (!token) {
        return res.status(401).json({ error: 'No authorization token provided' })
      }

      const { data: { user }, error } = await supabase.auth.getUser(token)
      
      if (error || !user) {
        return res.status(401).json({ error: 'Invalid or expired token' })
      }

      // Add user to request object
      req.user = user
      req.userId = user.id

      return handler(req, res)
    } catch (error) {
      console.error('Auth middleware error:', error)
      return res.status(500).json({ error: 'Authentication error' })
    }
  }
}

export const optionalAuth = (handler) => {
  return async (req, res) => {
    try {
      const token = req.headers.authorization?.replace('Bearer ', '')
      
      if (token) {
        const { data: { user } } = await supabase.auth.getUser(token)
        req.user = user
        req.userId = user?.id
      }

      return handler(req, res)
    } catch (error) {
      // Continue without auth if token is invalid
      return handler(req, res)
    }
  }
}