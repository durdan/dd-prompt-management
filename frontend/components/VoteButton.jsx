import React from 'react';
import './VoteButton.css';

const VoteButton = ({ 
  type, 
  active, 
  count, 
  onClick, 
  disabled, 
  loading 
}) => {
  const handleClick = () => {
    if (!disabled && !loading) {
      onClick(type);
    }
  };

  const getIcon = () => {
    return type === 'up' ? '▲' : '▼';
  };

  const getClassName = () => {
    let className = `vote-button vote-button--${type}`;
    if (active) className += ' vote-button--active';
    if (disabled) className += ' vote-button--disabled';
    if (loading) className += ' vote-button--loading';
    return className;
  };

  return (
    <button
      className={getClassName()}
      onClick={handleClick}
      disabled={disabled || loading}
      aria-label={`${type}vote`}
      title={`${type === 'up' ? 'Upvote' : 'Downvote'} (${count})`}
    >
      <span className="vote-button__icon">
        {loading ? '⟳' : getIcon()}
      </span>
      <span className="vote-button__count">{count}</span>
    </button>
  );
};

export default VoteButton;