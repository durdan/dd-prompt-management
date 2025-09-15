const RateLimiter = require('../rateLimiter/RateLimiter');
const MemoryStore = require('../stores/MemoryStore');

describe('RateLimiter', () => {
  let rateLimiter;
  let store;

  beforeEach(() => {
    store = new MemoryStore();
    rateLimiter = new RateLimiter(store);
  });

  afterEach(() => {
    store.destroy();
  });

  test('should allow first request', async () => {
    const config = { maxRequests: 10, windowMs: 60000 };
    const result = await rateLimiter.checkLimit('test-key', config);
    
    expect(result.allowed).toBe(true);
    expect(result.remaining).toBe(9);
  });

  test('should block requests when limit exceeded', async () => {
    const config = { maxRequests: 2, windowMs: 60000 };
    
    // Use up the limit
    await rateLimiter.checkLimit('test-key', config);
    await rateLimiter.checkLimit('test-key', config);
    
    // This should be blocked
    const result = await rateLimiter.checkLimit('test-key', config);
    expect(result.allowed).toBe(false);
    expect(result.remaining).toBe(0);
  });

  test('should handle different keys independently', async () => {
    const config = { maxRequests: 1, windowMs: 60000 };
    
    const result1 = await rateLimiter.checkLimit('key1', config);
    const result2 = await rateLimiter.checkLimit('key2', config);
    
    expect(result1.allowed).toBe(true);
    expect(result2.allowed).toBe(true);
  });
});