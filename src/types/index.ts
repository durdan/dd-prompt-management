export interface Prompt {
  id: string;
  title: string;
  content: string;
  author: string;
  votes: number;
  userVote?: 'up' | 'down' | null;
  createdAt: Date;
  rank?: number;
}

export interface VoteAction {
  promptId: string;
  voteType: 'up' | 'down';
}