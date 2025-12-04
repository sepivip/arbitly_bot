/**
 * Bot execution function - can be called via API or scheduled
 * Runs the bot logic iteration
 */

import type { Config } from '@netlify/functions';
import { runBotIteration } from '../../src/bot/netlify-bot';

export default async (req: Request) => {
  const startTime = Date.now();
  console.log('Bot iteration started at:', new Date().toISOString());

  try {
    // Run the bot iteration
    await runBotIteration();
    const executionTime = Date.now() - startTime;
    console.log(`Bot iteration completed successfully in ${executionTime}ms`);
    
    return new Response(JSON.stringify({ 
      success: true, 
      executionTime,
      timestamp: new Date().toISOString()
    }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    });
  } catch (error: any) {
    console.error('Bot iteration failed:', error);
    console.error('Error stack:', error.stack);
    console.error('Error message:', error.message);
    const executionTime = Date.now() - startTime;
    
    // Store error in database (but don't fail if this fails)
    try {
      const { storeActivity } = await import('../../src/db/service');
      await storeActivity({
        message: `Bot iteration error: ${error.message || String(error)}`,
        type: 'error',
      });
    } catch (dbError) {
      console.error('Failed to store error in database:', dbError);
    }

    return new Response(JSON.stringify({ 
      success: false, 
      error: error.message || String(error),
      errorType: error.constructor?.name,
      executionTime,
      timestamp: new Date().toISOString()
    }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }
};

export const config: Config = {
  schedule: '*/1 * * * *', // Every minute as backup (Netlify minimum)
};

