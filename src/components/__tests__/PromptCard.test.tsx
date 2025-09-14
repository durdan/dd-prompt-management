import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { PromptCard } from '../PromptCard';
import { Prompt } from '../../types';

const mockPrompt: Prompt = {
  id: '1',
  title: 'Test Prompt',
  content: 'This is a test prompt content',
  author: 'Test Author',
  votes: 5,
  userVote: null,
  createdAt: new Date('2023-01-01'),
  rank: 1
};

describe('PromptCard', () => {
  const mockOnVote = jest.fn();

  beforeEach(() => {
    mockOnVote.mockClear();
  });

  it('renders prompt information correctly', () => {
    render(<PromptCard prompt={mockPrompt} onVote={mockOnVote} />);
    
    expect(screen.getByText('Test Prompt')).toBeInTheDocument();
    expect(screen.getByText('This is a test prompt content')).toBeInTheDocument();
    expect(screen.getByText('by Test Author')).toBeInTheDocument();
    expect(screen.getByText('+5')).toBeInTheDocument();
  });

  it('shows rank when showRank is true', () => {
    render(<PromptCard prompt={mockPrompt} onVote={mockOnVote} showRank={true} />);
    
    expect(screen.getByText('1')).toBeInTheDocument();
  });

  it('handles vote actions correctly', () => {
    render(<PromptCard prompt={mockPrompt} onVote={mockOnVote} />);
    
    const upVoteButton = screen.getByRole('button', { name: /vote up/i });
    fireEvent.click(upVoteButton);
    
    expect(mockOnVote).toHaveBeenCalledWith({
      promptId: '1',
      voteType: 'up'
    });
  });

  it('displays user vote state correctly', () => {
    const votedPrompt = { ...mockPrompt, userVote: 'up' as const };
    render(<PromptCard prompt={votedPrompt} onVote={mockOnVote} />);
    
    const upVoteButton = screen.getByRole('button', { name: /vote up/i });
    expect(upVoteButton).toHaveClass('bg-green-500/20');
  });
});