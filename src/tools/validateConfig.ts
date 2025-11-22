import { validateConfig } from "../config/meanReversion";

/**
 * Validates the mean reversion bot configuration
 * Run with: npm run validate-config
 */
async function main() {
  console.log("🔍 Validating mean reversion bot configuration...");
  console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");

  const result = validateConfig();

  if (result.valid) {
    console.log("✅ Configuration is valid!");
    console.log("\n📋 Configuration loaded successfully:");
    
    // Load and display the config
    const { loadMeanReversionConfig } = await import("../config/meanReversion");
    const config = loadMeanReversionConfig();
    
    console.log(`  Upper threshold: ${(config.upperThreshold * 100).toFixed(2)}%`);
    console.log(`  Lower threshold: ${(config.lowerThreshold * 100).toFixed(2)}%`);
    console.log(`  Neutral band: ${(config.neutralBand * 100).toFixed(2)}%`);
    console.log(`  Poll interval: ${config.pollIntervalMs}ms`);
    console.log(`  Trade fraction: ${(config.tradeFraction * 100).toFixed(0)}%`);
    console.log(`  Min trade size: ${config.minTradeBtc} BTC`);
    console.log(`  Slippage: ${config.slippageBps / 100}% (${config.slippageBps} BPS)`);
    console.log(`  Extreme spread threshold: ${(config.extremeSpreadThreshold * 100).toFixed(2)}%`);
    console.log(`  Max consecutive errors: ${config.maxConsecutiveErrors}`);
    console.log(`  Error backoff: ${config.errorBackoffMs}ms`);
    
    console.log("\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
    process.exit(0);
  } else {
    console.error("❌ Configuration validation failed:");
    result.errors.forEach((error) => {
      console.error(`  ${error}`);
    });
    console.error("\nPlease fix the configuration file and try again.");
    process.exit(1);
  }
}

main().catch((error) => {
  console.error("❌ Fatal error:", error);
  process.exit(1);
});

