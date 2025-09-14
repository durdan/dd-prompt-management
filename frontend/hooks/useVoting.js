import { useState, useEffect, useCallback } from 'react';
import { voteService } from '../services/voteService';
import { useAuth } from './useAuth';

export const useVoting = (itemId) => {
  const { user } = useAuth();
  const [voteData, setVoteData] = useState({
    upvotes: 0,
    downvotes: 0,
    userVote: null, // 'up', 'down', or null
    loading: false,
    error: null
  });

  // Load initial vote data
  useEffect(() => {
    if (!itemId) return;
    
    const loadVotes = async () => {
      try {
        setVoteData(prev => ({ ...prev, loading: true, error: null }));
        const data = await voteService.getVotes(itemId);
        setVoteData(prev => ({
          ...prev,
          upvotes: data.upvotes,
          downvotes: data.downvotes,
          userVote: data.userVote,
          loading: false
        }));
      } catch (error) {
        setVoteData(prev => ({
          ...prev,
          error: error.message,
          loading: false
        }));
      }
    };

    loadVotes();
  }, [itemId]);

  const vote = useCallback(async (voteType) => {
    if (!user) {
      setVoteData(prev => ({ ...prev, error: 'Please log in to vote' }));
      return;
    }

    if (!['up', 'down'].includes(voteType)) {
      setVoteData(prev => ({ ...prev, error: 'Invalid vote type' }));
      return;
    }

    // Store current state for rollback
    const previousState = { ...voteData };
    
    // Optimistic update
    setVoteData(prev => {
      const newState = { ...prev, error: null };
      
      // Remove previous vote if exists
      if (prev.userVote === 'up') newState.upvotes--;
      if (prev.userVote === 'down') newState.downvotes--;
      
      // Add new vote or toggle off
      if (prev.userVote === voteType) {
        // Toggle off - remove vote
        newState.userVote = null;
      } else {
        // New vote or change vote
        newState.userVote = voteType;
        if (voteType === 'up') newState.upvotes++;
        if (voteType === 'down') newState.downvotes++;
      }
      
      return newState;
    });

    try {
      // Make API call
      if (previousState.userVote === voteType) {
        // Remove vote
        await voteService.removeVote(itemId);
      } else {
        // Add/change vote
        await voteService.vote(itemId, voteType);
      }
    } catch (error) {
      // Rollback on error
      setVoteData(prev => ({
        ...previousState,
        error: error.message
      }));
    }
  }, [itemId, user, voteData]);

  const clearError = useCallback(() => {
    setVoteData(prev => ({ ...prev, error: null }));
  }, []);

  return {
    ...voteData,
    vote,
    clearError,
    totalVotes: voteData.upvotes + voteData.downvotes,
    score: voteData.upvotes - voteData.downvotes
  };
};