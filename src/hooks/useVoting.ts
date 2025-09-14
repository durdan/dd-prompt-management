import { useState, useCallback } from 'react';
import { Prompt, VoteAction } from '../types';

export const useVoting = (initialPrompts: Prompt[]) => {
  const [prompts, setPrompts] = useState<Prompt[]>(initialPrompts);

  const handleVote = useCallback(({ promptId, voteType }: VoteAction) => {
    setPrompts(prev => prev.map(prompt => {
      if (prompt.id !== promptId) return prompt;

      const currentVote = prompt.userVote;
      let newVotes = prompt.votes;
      let newUserVote: 'up' | 'down' | null = voteType;

      // Calculate vote changes
      if (currentVote === voteType) {
        // Remove vote
        newVotes += voteType === 'up' ? -1 : 1;
        newUserVote = null;
      } else if (currentVote) {
        // Change vote
        newVotes += voteType === 'up' ? 2 : -2;
      } else {
        // New vote
        newVotes += voteType === 'up' ? 1 : -1;
      }

      return {
        ...prompt,
        votes: newVotes,
        userVote: newUserVote
      };
    }));
  }, []);

  return { prompts, handleVote };
};