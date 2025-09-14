const request = require('supertest');

// Mock database
const mockDb = {
  leaderboard: [
    { id: 1, name: 'Alice', score: 100, rank: 1 },
    { id: 2, name: 'Bob', score: 90, rank: 2 },
    { id: 3, name: 'Charlie', score: 80, rank: 3 }
  ],
  votes: [
    { id: 1, userId: 1, itemId: 1, value: 1 },
    { id: 2, userId: 2, itemId: 1, value: -1 }
  ],
  users: [
    { id: 1, username: 'alice', email: 'alice@test.com' },
    { id: 2, username: 'bob', email: 'bob@test.com' }
  ]
};

// Mock JWT tokens
const validToken = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOjEsInVzZXJuYW1lIjoiYWxpY2UifQ.mock';
const expiredToken = 'expired.token.here';
const invalidToken = 'invalid.token.format';

// Test helpers
const createAuthHeader = (token) => ({ Authorization: `Bearer ${token}` });

const resetMockDb = () => {
  mockDb.leaderboard = [
    { id: 1, name: 'Alice', score: 100, rank: 1 },
    { id: 2, name: 'Bob', score: 90, rank: 2 },
    { id: 3, name: 'Charlie', score: 80, rank: 3 }
  ];
  mockDb.votes = [
    { id: 1, userId: 1, itemId: 1, value: 1 },
    { id: 2, userId: 2, itemId: 1, value: -1 }
  ];
};

module.exports = {
  mockDb,
  validToken,
  expiredToken,
  invalidToken,
  createAuthHeader,
  resetMockDb
};