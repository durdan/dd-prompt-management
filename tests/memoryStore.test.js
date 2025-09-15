const MemoryStore = require('../stores/MemoryStore');

describe('MemoryStore', () => {
  let store;

  beforeEach(() => {
    store = new MemoryStore();
  });

  afterEach(() => {
    store.destroy();
  });

  test('should store and retrieve data', () => {
    const data = { count: 1 };
    store.set('test-key', data, 1000);
    
    const retrieved = store.get('test-key');
    expect(retrieved.count).toBe(1);
  });

  test('should return null for expired data', (done) => {
    const data = { count: 1 };
    store.set('test-key', data, 10); // 10ms TTL
    
    setTimeout(() => {
      const retrieved = store.get('test-key');
      expect(retrieved).toBeNull();
      done();
    }, 20);
  });

  test('should return null for non-existent keys', () => {
    const retrieved = store.get('non-existent');
    expect(retrieved).toBeNull();
  });
});