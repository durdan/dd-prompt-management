import { verifyScheduleConfiguration } from '../lib/task-verifier.js';

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const verification = await verifyScheduleConfiguration();
    
    return res.status(verification.valid ? 200 : 400).json({
      ...verification,
      timestamp: new Date().toISOString(),
      schedule: {
        cron: '0 8,20 * * *',
        description: 'Runs at 8:00 AM and 8:00 PM UTC daily',
        nextRuns: getNextCronRuns()
      }
    });

  } catch (error) {
    return res.status(500).json({
      valid: false,
      error: error.message,
      timestamp: new Date().toISOString()
    });
  }
}

function getNextCronRuns() {
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);

  const runs = [];
  
  // Today's runs
  const morning = new Date(today);
  morning.setUTCHours(8, 0, 0, 0);
  const evening = new Date(today);
  evening.setUTCHours(20, 0, 0, 0);

  if (morning > now) runs.push(morning.toISOString());
  if (evening > now) runs.push(evening.toISOString());

  // Tomorrow's runs if we need more
  if (runs.length < 2) {
    const tomorrowMorning = new Date(tomorrow);
    tomorrowMorning.setUTCHours(8, 0, 0, 0);
    const tomorrowEvening = new Date(tomorrow);
    tomorrowEvening.setUTCHours(20, 0, 0, 0);

    if (runs.length === 0) {
      runs.push(tomorrowMorning.toISOString(), tomorrowEvening.toISOString());
    } else {
      runs.push(tomorrowMorning.toISOString());
    }
  }

  return runs.slice(0, 2);
}