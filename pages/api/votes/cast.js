import { requireAuth } from '../../../middleware/auth'
import { supabase } from '../../../supabase/client'

const handler = async (req, res) => {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' })
  }

  const { pollId, optionId } = req.body
  const userId = req.userId

  if (!pollId || !optionId) {
    return res.status(400).json({ error: 'Poll ID and option ID are required' })
  }

  try {
    // Check if user already voted
    const { data: existingVote } = await supabase
      .from('votes')
      .select('id')
      .eq('poll_id', pollId)
      .eq('user_id', userId)
      .single()

    if (existingVote) {
      return res.status(409).json({ error: 'User has already voted on this poll' })
    }

    // Cast vote
    const { data, error } = await supabase
      .from('votes')
      .insert({
        poll_id: pollId,
        option_id: optionId,
        user_id: userId
      })
      .select()
      .single()

    if (error) throw error

    res.status(201).json({ vote: data })
  } catch (error) {
    console.error('Vote casting error:', error)
    res.status(500).json({ error: 'Failed to cast vote' })
  }
}

export default requireAuth(handler)