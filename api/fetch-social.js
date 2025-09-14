import { fetchSocialMediaData } from '../lib/social-fetcher.js';
import { verifyTaskExecution } from '../lib/task-verifier.js';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    console.log(`[${new Date().toISOString()}] Manual social media fetch triggered`);
    
    const results = await fetchSocialMediaData();
    const verification = await verifyTaskExecution(results);
    
    return res.status(200).json({
      success: true,
      timestamp: new Date().toISOString(),
      results,
      verification,
      trigger: 'manual'
    });

  } catch (error) {
    console.error(`[${new Date().toISOString()}] Manual fetch failed:`, error);
    
    return res.status(500).json({
      success: false,
      error: error.message,
      timestamp: new Date().toISOString(),
      trigger: 'manual'
    });
  }
}