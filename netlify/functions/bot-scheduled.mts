/**
 * Scheduled function that runs the bot logic every 10 seconds
 * Note: Netlify scheduled functions have a 30-second limit, so we'll run every minute
 * and check multiple times within that minute
 */

import type { Config } from '@netlify/functions';
import { runBotIteration } from '../../src/bot/netlify-bot';

export default async (req: Request) => {
  const { next_run } = await req.json();
  console.log('Bot scheduled function triggered. Next run:', next_run);

  try {
    await runBotIteration();
    console.log('Bot iteration completed successfully');
  } catch (error: any) {
    console.error('Bot iteration failed:', error.message);
    // Store error in database
    try {
      const { storeActivity } = await import('../../src/db/service');
      await storeActivity({
        message: `Bot iteration error: ${error.message}`,
        type: 'error',
      });
    } catch (dbError) {
      console.error('Failed to store error in database:', dbError);
    }
  }
};

export const config: Config = {
  schedule: '*/1 * * * *', // Every minute (CRON format)
};

