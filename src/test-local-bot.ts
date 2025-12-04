/**
 * Local test script to run bot iterations
 * Run with: npm run test:local
 */

import { runBotIteration } from "./bot/netlify-bot";

async function testLocalBot() {
  console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
  console.log("🧪 Testing Bot Locally");
  console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n");

  try {
    await runBotIteration();
    console.log("\n✅ Bot iteration completed successfully!");
  } catch (error: any) {
    console.error("\n❌ Bot iteration failed:");
    console.error(error.message || error);
    if (error.stack) {
      console.error("\nStack trace:");
      console.error(error.stack);
    }
    process.exit(1);
  }
}

testLocalBot();

