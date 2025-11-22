import { TOKENS } from "../constant/address";
import { executeSwap } from "../execution/executeSwap";

/**
 * Test script to execute a single small swap
 * WARNING: This executes a REAL swap on mainnet!
 * Run with: npm run test-swap-once
 * 
 * Make sure you have:
 * 1. Small amount of cbBTC in your wallet
 * 2. SOL for transaction fees
 * 3. Test with VERY small amounts first (0.0001 BTC or less)
 */
async function main() {
  try {
    console.log("⚠️  WARNING: This will execute a REAL swap on Solana mainnet!");
    console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
    
    // VERY small amount for testing: 0.0001 BTC = 10,000 raw units (8 decimals)
    const amountBtc = 0.0001;
    const amountRaw = BigInt(Math.round(amountBtc * 10 ** TOKENS.CBBTC.decimals));
    
    console.log(`\nSwapping: ${amountBtc} ${TOKENS.CBBTC.symbol} → ${TOKENS.WBTC.symbol}`);
    console.log(`Amount (raw): ${amountRaw.toString()}`);
    console.log(`Slippage: 0.5% (50 bps)\n`);

    const signature = await executeSwap({
      inputMint: TOKENS.CBBTC.mint,
      outputMint: TOKENS.WBTC.mint,
      amountIn: amountRaw,
      slippageBps: 50,
    });

    console.log("\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
    console.log("✅ Swap executed successfully!");
    console.log(`Transaction signature: ${signature}`);
    console.log(`View on Solscan: https://solscan.io/tx/${signature}`);
    console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
  } catch (error: any) {
    console.error("\n❌ Swap failed:", error.message || error);
    if (error.stack) {
      console.error(error.stack);
    }
    process.exit(1);
  }
}

main().catch(console.error);

