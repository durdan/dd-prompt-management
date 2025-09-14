import React from 'react';
import { Prompt, VoteAction } from '../types';
import { PromptCard } from './PromptCard';

interface LeaderboardListProps {
  prompts: Prompt[];
  onVote: (action: VoteAction) => void;
  title?: string;
  emptyMessage?: string;
}

export const LeaderboardList: React.FC<LeaderboardListProps> = ({
  prompts,
  onVote,
  title = "Prompt Leaderboard",
  emptyMessage = "No prompts available"
}) => {
  // Sort prompts by votes and add rank
  const rankedPrompts = prompts
    .sort((a, b) => b.votes - a.votes)
    .map((prompt, index) => ({
      ...prompt,
      rank: index + 1
    }));

  if (prompts.length === 0) {
    return (
      <div className="text-center py-12">
        <div className="text-gray-400 text-lg">{emptyMessage}</div>
      </div>
    );
  }

  return (
    <div className="w-full max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="mb-8">
        <h2 className="text-2xl sm:text-3xl font-bold text-white text-center mb-2">
          {title}
        </h2>
        <div className="w-24 h-1 bg-gradient-to-r from-blue-400 to-purple-500 mx-auto rounded-full" />
      </div>

      <div className="space-y-4 sm:space-y-6">
        {rankedPrompts.map((prompt) => (
          <PromptCard
            key={prompt.id}
            prompt={prompt}
            onVote={onVote}
            showRank={true}
          />
        ))}
      </div>
    </div>
  );
};