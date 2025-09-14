import React from 'react';
import { ChevronUpIcon, ChevronDownIcon } from '@heroicons/react/24/outline';
import { getVoteButtonClasses } from '../utils/styles';

interface VoteButtonProps {
  voteType: 'up' | 'down';
  isActive: boolean;
  onClick: () => void;
  disabled?: boolean;
}

export const VoteButton: React.FC<VoteButtonProps> = ({
  voteType,
  isActive,
  onClick,
  disabled = false
}) => {
  const Icon = voteType === 'up' ? ChevronUpIcon : ChevronDownIcon;
  
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={`${getVoteButtonClasses(isActive, voteType)} ${
        disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'
      }`}
      aria-label={`Vote ${voteType}`}
    >
      <Icon className="w-4 h-4" />
    </button>
  );
};