import React from 'react';
import { Prompt, VoteAction } from '../types';
import { VoteButton } from './VoteButton';
import { glassmorphismClasses, shadowClasses, formatTimeAgo } from '../utils/styles';

interface PromptCardProps {
  prompt: Prompt;
  onVote: (action: VoteAction) => void;
  showRank?: boolean;
}

export const PromptCard: React.FC<PromptCardProps> = ({
  prompt,
  onVote,
  showRank = false
}) => {
  const handleVote = (voteType: 'up' | 'down') => {
    onVote({ promptId: prompt.id, voteType });
  };

  return (
    <div className={`
      ${glassmorphismClasses} ${shadowClasses}
      rounded-xl p-4 sm:p-6 transition-all duration-300 hover:shadow-xl hover:shadow-black/20
      hover:bg-white/15 group
    `}>
      <div className="flex flex-col sm:flex-row gap-4">
        {/* Rank Badge */}
        {showRank && prompt.rank && (
          <div className="flex-shrink-0 self-start">
            <div className="w-8 h-8 rounded-full bg-gradient-to-r from-yellow-400 to-orange-500 
                          flex items-center justify-center text-white font-bold text-sm">
              {prompt.rank}
            </div>
          </div>
        )}

        {/* Content */}
        <div className="flex-1 min-w-0">
          <h3 className="text-lg sm:text-xl font-semibold text-white mb-2 line-clamp-2">
            {prompt.title}
          </h3>
          <p className="text-gray-300 text-sm sm:text-base mb-3 line-clamp-3">
            {prompt.content}
          </p>
          <div className="flex items-center justify-between text-xs sm:text-sm text-gray-400">
            <span>by {prompt.author}</span>
            <span>{formatTimeAgo(prompt.createdAt)}</span>
          </div>
        </div>

        {/* Voting Section */}
        <div className="flex sm:flex-col items-center gap-2 self-start">
          <VoteButton
            voteType="up"
            isActive={prompt.userVote === 'up'}
            onClick={() => handleVote('up')}
          />
          <div className={`
            px-2 py-1 rounded-md text-sm font-medium min-w-[2rem] text-center
            ${prompt.votes > 0 ? 'text-green-400' : prompt.votes < 0 ? 'text-red-400' : 'text-gray-400'}
          `}>
            {prompt.votes > 0 ? '+' : ''}{prompt.votes}
          </div>
          <VoteButton
            voteType="down"
            isActive={prompt.userVote === 'down'}
            onClick={() => handleVote('down')}
          />
        </div>
      </div>
    </div>
  );
};