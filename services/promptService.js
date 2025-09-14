// In-memory storage (use database in production)
const prompts = new Map();
const userVotes = new Map(); // Track user votes to prevent duplicate voting

// Initialize with sample data
prompts.set('prompt1', {
  id: 'prompt1',
  title: 'Creative Writing Assistant',
  content: 'Help me write a compelling story about...',
  score: 15,
  createdAt: new Date('2024-01-01')
});

prompts.set('prompt2', {
  id: 'prompt2',
  title: 'Code Review Helper',
  content: 'Review this code and suggest improvements...',
  score: 8,
  createdAt: new Date('2024-01-02')
});

prompts.set('prompt3', {
  id: 'prompt3',
  title: 'Data Analysis Guide',
  content: 'Analyze this dataset and provide insights...',
  score: 23,
  createdAt: new Date('2024-01-03')
});

class PromptService {
  async getTopPrompts(limit = 10) {
    const allPrompts = Array.from(prompts.values());
    
    return allPrompts
      .sort((a, b) => {
        // Sort by score (desc), then by creation date (desc) for ties
        if (b.score !== a.score) {
          return b.score - a.score;
        }
        return new Date(b.createdAt) - new Date(a.createdAt);
      })
      .slice(0, limit)
      .map(prompt => ({
        id: prompt.id,
        title: prompt.title,
        content: prompt.content,
        score: prompt.score,
        createdAt: prompt.createdAt
      }));
  }

  async voteOnPrompt(promptId, vote, userId = null) {
    // Validate prompt exists
    const prompt = prompts.get(promptId);
    if (!prompt) {
      return {
        success: false,
        error: 'Prompt not found'
      };
    }

    // Check for duplicate votes (if userId provided)
    if (userId) {
      const voteKey = `${userId}:${promptId}`;
      if (userVotes.has(voteKey)) {
        return {
          success: false,
          error: 'User has already voted on this prompt'
        };
      }
      userVotes.set(voteKey, vote);
    }

    // Update score
    prompt.score += vote;
    prompts.set(promptId, prompt);

    return {
      success: true,
      newScore: prompt.score
    };
  }

  // Helper method for testing
  async getPromptById(promptId) {
    return prompts.get(promptId);
  }

  // Helper method for testing
  async resetVotes() {
    userVotes.clear();
  }
}

module.exports = new PromptService();