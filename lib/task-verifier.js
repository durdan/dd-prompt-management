export async function verifyTaskExecution(results) {
  if (!results) {
    return {
      status: 'failed',
      reason: 'No results provided',
      timestamp: new Date().toISOString()
    };
  }

  // Check if task ran
  if (!results.timestamp) {
    return {
      status: 'failed',
      reason: 'Missing execution timestamp',
      timestamp: new Date().toISOString()
    };
  }

  // Check if execution is recent (within last 5 minutes)
  const executionTime = new Date(results.timestamp);
  const now = new Date();
  const timeDiff = (now - executionTime) / 1000 / 60; // minutes

  if (timeDiff > 5) {
    return {
      status: 'warning',
      reason: `Execution timestamp is ${Math.round(timeDiff)} minutes old`,
      timestamp: new Date().toISOString()
    };
  }

  // Check platform results
  const platformChecks = results.platforms?.map(platform => ({
    platform: platform.platform,
    success: platform.success,
    hasData: platform.count > 0,
    error: platform.error
  })) || [];

  const successfulPlatforms = platformChecks.filter(p => p.success).length;
  const totalPlatforms = platformChecks.length;

  // Determine overall status
  let status = 'success';
  let reason = `${successfulPlatforms}/${totalPlatforms} platforms successful`;

  if (successfulPlatforms === 0) {
    status = 'failed';
    reason = 'All platforms failed';
  } else if (successfulPlatforms < totalPlatforms) {
    status = 'partial';
    reason = `${totalPlatforms - successfulPlatforms} platforms failed`;
  }

  return {
    status,
    reason,
    details: {
      executionTime: results.timestamp,
      timeSinceExecution: `${Math.round(timeDiff * 100) / 100} minutes`,
      platformResults: platformChecks,
      summary: results.summary
    },
    timestamp: new Date().toISOString()
  };
}

export async function verifyScheduleConfiguration() {
  // Check if cron secret is configured
  if (!process.env.CRON_SECRET) {
    return {
      valid: false,
      issues: ['CRON_SECRET environment variable not set']
    };
  }

  // Check if API tokens are configured
  const requiredTokens = ['TWITTER_API_TOKEN', 'INSTAGRAM_API_TOKEN', 'LINKEDIN_API_TOKEN'];
  const missingTokens = requiredTokens.filter(token => !process.env[token]);

  const issues = [];
  if (missingTokens.length > 0) {
    issues.push(`Missing API tokens: ${missingTokens.join(', ')}`);
  }

  return {
    valid: issues.length === 0,
    issues,
    configuration: {
      cronSecret: !!process.env.CRON_SECRET,
      enabledPlatforms: process.env.ENABLED_PLATFORMS || 'twitter,instagram,linkedin',
      apiTokens: requiredTokens.reduce((acc, token) => {
        acc[token] = !!process.env[token];
        return acc;
      }, {})
    }
  };
}