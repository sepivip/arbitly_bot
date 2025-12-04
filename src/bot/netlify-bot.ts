/**
 * Bot logic adapted for Netlify serverless environment
 * Runs iterations for all trading pairs
 */

import { initConnectionAndPayer } from "../config/program";
import { runPairIteration } from "./pair-iteration";
import { PAIRS } from "./pair-config";

/**
 * Run bot iterations for all trading pairs
 */
export async function runBotIteration(): Promise<void> {
  // Initialize connection and payer first
  await initConnectionAndPayer();
  
  console.log('Running bot iterations for all trading pairs...');
  
  // Run iteration for each pair
  const pairResults = await Promise.allSettled(
    Object.values(PAIRS).map(pairConfig => 
      runPairIteration(pairConfig).catch(error => {
        console.error(`[${pairConfig.pair}] Pair iteration failed:`, error);
        // Don't throw - let other pairs continue
      })
    )
  );
  
  // Log results
  const successful = pairResults.filter(r => r.status === 'fulfilled').length;
  const failed = pairResults.filter(r => r.status === 'rejected').length;
  console.log(`Bot iteration completed: ${successful} pairs succeeded, ${failed} pairs failed`);
  
  if (failed > 0) {
    // If all pairs failed, throw an error
    if (successful === 0) {
      throw new Error('All pair iterations failed');
    }
  }
}

