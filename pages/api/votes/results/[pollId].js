import { optionalAuth } from '../../../../middleware/auth'
import { supabase } from '../../../../supabase/client'

const handler = async (req, res) => {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' })
  }

  const { pollId } = req.query

  if (!pollId) {
    return res.status(400).json({ error: 'Poll ID is required' })
  }

  try {
    // Get vote counts
    const { data: results, error } = await supabase
      .from('votes')
      .select(`
        option_id,
        poll_options!inner(id, text),
        count
      `)
      .eq('poll_id', pollId)

    if (error) throw error

    // Check if user has voted (if authenticated)
    let userVote = null
    if (req.userId) {
      const { data } = await supabase
        .from('votes')
        .select('option_id')
        .eq('poll_id', pollId)
        .eq('user_id', req.userId)
        .single()
      
      userVote = data?.option_id || null
    }

    res.status(200).json({ 
      results: results || [],
      userVote,
      isAuthenticated: !!req.userId
    })
  } catch (error) {
    console.error('Results fetch error:', error)
    res.status(500).json({ error: 'Failed to fetch results' })
  }
}

export default optionalAuth(handler)