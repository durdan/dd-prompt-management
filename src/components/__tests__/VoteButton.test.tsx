import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { VoteButton } from '../VoteButton';

describe('VoteButton', () => {
  const mockOnClick = jest.fn();

  beforeEach(() => {
    mockOnClick.mockClear();
  });

  it('renders up vote button correctly', () => {
    render(
      <VoteButton voteType="up" isActive={false} onClick={mockOnClick} />
    );
    
    const button = screen.getByRole('button', { name: /vote up/i });
    expect(button).toBeInTheDocument();
  });

  it('handles click events', () => {
    render(
      <VoteButton voteType="up" isActive={false} onClick={mockOnClick} />
    );
    
    const button = screen.getByRole('button');
    fireEvent.click(button);
    
    expect(mockOnClick).toHaveBeenCalledTimes(1);
  });

  it('disables button when disabled prop is true', () => {
    render(
      <VoteButton voteType="up" isActive={false} onClick={mockOnClick} disabled={true} />
    );
    
    const button = screen.getByRole('button');
    expect(button).toBeDisabled();
    
    fireEvent.click(button);
    expect(mockOnClick).not.toHaveBeenCalled();
  });

  it('applies active styles when isActive is true', () => {
    render(
      <VoteButton voteType="up" isActive={true} onClick={mockOnClick} />
    );
    
    const button = screen.getByRole('button');
    expect(button).toHaveClass('bg-green-500/20', 'text-green-400');
  });
});