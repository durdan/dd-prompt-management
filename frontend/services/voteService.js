class VoteService {
  constructor() {
    this.baseUrl = '/api/votes';
  }

  async vote(itemId, voteType) {
    const token = localStorage.getItem('authToken');
    if (!token) throw new Error('Authentication required');

    const response = await fetch(`${this.baseUrl}/${itemId}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify({ voteType })
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || 'Vote failed');
    }

    return response.json();
  }

  async getVotes(itemId) {
    const response = await fetch(`${this.baseUrl}/${itemId}`);
    if (!response.ok) throw new Error('Failed to fetch votes');
    return response.json();
  }

  async removeVote(itemId) {
    const token = localStorage.getItem('authToken');
    if (!token) throw new Error('Authentication required');

    const response = await fetch(`${this.baseUrl}/${itemId}`, {
      method: 'DELETE',
      headers: { 'Authorization': `Bearer ${token}` }
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || 'Remove vote failed');
    }

    return response.json();
  }
}

export const voteService = new VoteService();