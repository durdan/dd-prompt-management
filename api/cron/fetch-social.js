import { fetchSocialMediaData } from '../../lib/social-fetcher.js';
import { verifyTaskExecution } from '../../lib/task-verifier.js';

export default async function handler(req, res) {
  // Verify this is a cron request
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const authHeader = req.headers.authorization;
  if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  try {
    console.log(`[${new Date().toISOString()}] Starting scheduled social media fetch`);
    
    const results = await fetchSocialMediaData();
    
    // Verify the task executed correctly
    const verification = await verifyTaskExecution(results);
    
    console.log(`[${new Date().toISOString()}] Fetch completed:`, {
      success: results.success,
      platforms: results.platforms,
      verification: verification.status
    });

    return res.status(200).json({
      success: true,
      timestamp: new Date().toISOString(),
      results,
      verification
    });

  } catch (error) {
    console.error(`[${new Date().toISOString()}] Scheduled fetch failed:`, error);
    
    return res.status(500).json({
      success: false,
      error: error.message,
      timestamp: new Date().toISOString()
    });
  }
}