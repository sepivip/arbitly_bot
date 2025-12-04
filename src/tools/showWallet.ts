/**
 * Show the wallet address being used by the bot
 * Run with: npm run show-wallet
 */

import { getPayer } from "../config/program";

async function showWallet() {
  try {
    const payer = await getPayer();
    const walletAddress = payer.publicKey.toBase58();
    
    console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
    console.log("🔑 Bot Wallet Address");
    console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
    console.log(`\nWallet: ${walletAddress}\n`);
    console.log(`Solscan: https://solscan.io/account/${walletAddress}`);
    console.log(`Solana Explorer: https://explorer.solana.com/address/${walletAddress}\n`);
    console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
    console.log("\n💡 This is the wallet address the bot uses to:");
    console.log("   - Check token balances");
    console.log("   - Execute swaps");
    console.log("   - Pay transaction fees");
    console.log("\n⚠️  Make sure TSLA tokens are in THIS wallet!");
  } catch (error: any) {
    console.error("❌ Error loading wallet:", error.message);
    console.error("\n💡 Make sure PRIVATE_KEY environment variable is set");
  }
}

showWallet().catch(console.error);

