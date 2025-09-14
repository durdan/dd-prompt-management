const PLATFORMS = {
  twitter: {
    name: 'Twitter',
    endpoint: 'https://api.twitter.com/2/tweets/search/recent',
    headers: (token) => ({ 'Authorization': `Bearer ${token}` })
  },
  instagram: {
    name: 'Instagram',
    endpoint: 'https://graph.instagram.com/me/media',
    headers: (token) => ({ 'Authorization': `Bearer ${token}` })
  },
  linkedin: {
    name: 'LinkedIn',
    endpoint: 'https://api.linkedin.com/v2/shares',
    headers: (token) => ({ 'Authorization': `Bearer ${token}` })
  }
};

async function fetchFromPlatform(platform, config) {
  const token = process.env[`${platform.toUpperCase()}_API_TOKEN`];
  
  if (!token) {
    throw new Error(`Missing API token for ${platform}`);
  }

  try {
    const response = await fetch(config.endpoint, {
      method: 'GET',
      headers: {
        ...config.headers(token),
        'Content-Type': 'application/json'
      }
    });

    if (!response.ok) {
      throw new Error(`${config.name} API error: ${response.status}`);
    }

    const data = await response.json();
    
    return {
      platform,
      success: true,
      count: data.data?.length || 0,
      timestamp: new Date().toISOString()
    };

  } catch (error) {
    return {
      platform,
      success: false,
      error: error.message,
      timestamp: new Date().toISOString()
    };
  }
}

export async function fetchSocialMediaData() {
  const enabledPlatforms = (process.env.ENABLED_PLATFORMS || 'twitter,instagram,linkedin')
    .split(',')
    .map(p => p.trim());

  const fetchPromises = enabledPlatforms.map(platform => {
    const config = PLATFORMS[platform];
    if (!config) {
      return Promise.resolve({
        platform,
        success: false,
        error: `Unknown platform: ${platform}`,
        timestamp: new Date().toISOString()
      });
    }
    
    return fetchFromPlatform(platform, config);
  });

  const results = await Promise.allSettled(fetchPromises);
  
  const platformResults = results.map(result => 
    result.status === 'fulfilled' ? result.value : {
      success: false,
      error: result.reason?.message || 'Unknown error',
      timestamp: new Date().toISOString()
    }
  );

  const successCount = platformResults.filter(r => r.success).length;
  
  return {
    success: successCount > 0,
    platforms: platformResults,
    summary: {
      total: platformResults.length,
      successful: successCount,
      failed: platformResults.length - successCount
    },
    timestamp: new Date().toISOString()
  };
}