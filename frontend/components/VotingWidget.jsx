import React from 'react';
import VoteButton from './VoteButton';
import { useVoting } from '../hooks/useVoting';
import { useAuth } from '../hooks/useAuth';
import './VotingWidget.css';

const VotingWidget = ({ itemId, className = '' }) => {
  const { user } = useAuth();
  const {
    upvotes,
    downvotes,
    userVote,
    loading,
    error,
    vote,
    clearError,
    score
  } = useVoting(itemId);

  if (!itemId) {
    return <div className="voting-widget voting-widget--error">Invalid item</div>;
  }

  return (
    <div className={`voting-widget ${className}`}>
      <div className="voting-widget__buttons">
        <VoteButton
          type="up"
          active={userVote === 'up'}
          count={upvotes}
          onClick={vote}
          disabled={!user}
          loading={loading}
        />
        
        <div className="voting-widget__score">
          <span className={`score ${score >= 0 ? 'score--positive' : 'score--negative'}`}>
            {score > 0 ? '+' : ''}{score}
          </span>
        </div>
        
        <VoteButton
          type="down"
          active={userVote === 'down'}
          count={downvotes}
          onClick={vote}
          disabled={!user}
          loading={loading}
        />
      </div>
      
      {error && (
        <div className="voting-widget__error">
          <span>{error}</span>
          <button 
            className="error-dismiss"
            onClick={clearError}
            aria-label="Dismiss error"
          >
            ×
          </button>
        </div>
      )}
      
      {!user && (
        <div className="voting-widget__auth-prompt">
          <small>Log in to vote</small>
        </div>
      )}
    </div>
  );
};

export default VotingWidget;