import { fetchSocialMediaData } from '../lib/social-fetcher.js';

// Mock fetch globally
global.fetch = jest.fn();

describe('Social Media Fetcher', () => {
  beforeEach(() => {
    fetch.mockClear();
    process.env.TWITTER_API_TOKEN = 'test-twitter-token';
    process.env.INSTAGRAM_API_TOKEN = 'test-instagram-token';
    process.env.ENABLED_PLATFORMS = 'twitter,instagram';
  });

  afterEach(() => {
    delete process.env.TWITTER_API_TOKEN;
    delete process.env.INSTAGRAM_API_TOKEN;
    delete process.env.ENABLED_PLATFORMS;
  });

  test('successfully fetches from all platforms', async () => {
    fetch.mockResolvedValue({
      ok: true,
      json: () => Promise.resolve({ data: [{ id: 1 }, { id: 2 }] })
    });

    const result = await fetchSocialMediaData();

    expect(result.success).toBe(true);
    expect(result.platforms).toHaveLength(2);
    expect(result.summary.successful).toBe(2);
    expect(result.summary.failed).toBe(0);
  });

  test('handles API failures gracefully', async () => {
    fetch.mockResolvedValue({
      ok: false,
      status: 401
    });

    const result = await fetchSocialMediaData();

    expect(result.success).toBe(false);
    expect(result.platforms.every(p => !p.success)).toBe(true);
    expect(result.summary.failed).toBe(2);
  });

  test('handles missing API tokens', async () => {
    delete process.env.TWITTER_API_TOKEN;

    const result = await fetchSocialMediaData();

    const twitterResult = result.platforms.find(p => p.platform === 'twitter');
    expect(twitterResult.success).toBe(false);
    expect(twitterResult.error).toContain('Missing API token');
  });

  test('handles unknown platforms', async () => {
    process.env.ENABLED_PLATFORMS = 'unknown-platform';

    const result = await fetchSocialMediaData();

    expect(result.platforms[0].success).toBe(false);
    expect(result.platforms[0].error).toContain('Unknown platform');
  });
});