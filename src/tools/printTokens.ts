import { BTC_WRAPPERS } from "../constant/btcWrappers";

/**
 * Helper script to print BTC wrapper token information
 * Run with: npm run print-tokens
 */
function main() {
  console.log("🔍 BTC Wrapper Tokens:");
  console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
  
  BTC_WRAPPERS.forEach((token) => {
    console.log(`\n${token.symbol}:`);
    console.log(`  Mint: ${token.mint.toBase58()}`);
    console.log(`  Decimals: ${token.decimals}`);
  });
  
  console.log("\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
}

main();

