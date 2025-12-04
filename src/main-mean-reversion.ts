import { PublicKey } from "@solana/web3.js";
import { getAssociatedTokenAddressSync, getAccount } from "@solana/spl-token";
import { getConnection, getPayer } from "./config/program";
import { TOKENS } from "./constant/address";
import { getDirectQuote } from "./strategy/priceService";
import { decideAction } from "./strategy/meanReversion";
import { Holding } from "./strategy/types";
import { executeSwap } from "./execution/executeSwap";
import { sleep } from "./utils";
import { loadMeanReversionConfig } from "./config/meanReversion";
import { stateManager } from "./ui/stateManager";

// Load configuration from file
let config: ReturnType<typeof loadMeanReversionConfig>;
try {
  config = loadMeanReversionConfig();
} catch (error: any) {
  console.error("❌ Failed to load configuration:", error.message);
  process.exit(1);
}

// Environment overrides (for DRY_RUN mode)
const DRY_RUN = process.env.DRY_RUN === "true" || process.env.DRY_RUN === "1";

/**
 * Get token balance in human-readable units
 */
async function getTokenBalance(mint: PublicKey, decimals: number, connection: any, payer: any): Promise<number> {
  try {
    const ata = getAssociatedTokenAddressSync(mint, payer.publicKey);
    const accountInfo = await getAccount(connection, ata);
    return Number(accountInfo.amount) / 10 ** decimals;
  } catch (error: any) {
    // Account doesn't exist or has no balance
    // Check for various error messages that indicate missing account
    const errorMsg = error.message || error.toString();
    if (
      errorMsg.includes("could not find account") ||
      errorMsg.includes("TokenAccountNotFoundError") ||
      errorMsg.includes("Invalid param: could not find account")
    ) {
      return 0;
    }
    throw error;
  }
}

/**
 * Refresh balances and determine current holding
 */
async function refreshBalancesAndHolding(connection: any, payer: any): Promise<{ holding: Holding; cbBalance: number; wbBalance: number; totalBtc: number }> {
  const [cbBalance, wbBalance] = await Promise.all([
    getTokenBalance(TOKENS.CBBTC.mint, TOKENS.CBBTC.decimals, connection, payer),
    getTokenBalance(TOKENS.WBTC.mint, TOKENS.WBTC.decimals, connection, payer),
  ]);

  const holding: Holding = cbBalance > wbBalance ? "CBBTC" : "WBTC";
  const totalBtc = cbBalance + wbBalance;

  return { holding, cbBalance, wbBalance, totalBtc };
}

/**
 * Convert BTC amount to raw units
 */
function toRawAmount(amountBtc: number, decimals: number = 8): bigint {
  return BigInt(Math.round(amountBtc * 10 ** decimals));
}

/**
 * Main mean reversion bot
 */
async function main() {
  const connection = await getConnection();
  const payer = await getPayer();

  console.log("🚀 Mean Reversion Bot Starting...");
  console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
  console.log(`Wallet: ${payer.publicKey.toBase58()}`);
  console.log(`Mode: ${DRY_RUN ? "🔒 DRY RUN (no real swaps)" : "⚡ LIVE MODE (real swaps)"}`);
  console.log(`Configuration:`);
  console.log(`  Upper threshold: ${(config.upperThreshold * 100).toFixed(2)}%`);
  console.log(`  Lower threshold: ${(config.lowerThreshold * 100).toFixed(2)}%`);
  console.log(`  Neutral band: ${(config.neutralBand * 100).toFixed(2)}%`);
  console.log(`  Poll interval: ${config.pollIntervalMs}ms`);
  console.log(`  Trade amount: 100% of current token (full balance)`);
  console.log(`  Min trade size: ${config.minTradeBtc} BTC`);
  console.log(`  Slippage: ${config.slippageBps / 100}% (${config.slippageBps} BPS)`);
  console.log(`  Extreme spread threshold: ${(config.extremeSpreadThreshold * 100).toFixed(2)}%`);
  console.log(`  Max consecutive errors: ${config.maxConsecutiveErrors}`);
  console.log(`  Error backoff: ${config.errorBackoffMs}ms`);
  console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n");

  // Get initial balances
  const initial = await refreshBalancesAndHolding(connection, payer);
  let holding: Holding = initial.holding;
  let cbBalance = initial.cbBalance;
  let wbBalance = initial.wbBalance;
  let totalBtc = initial.totalBtc;

  console.log(`Initial balances:`);
  console.log(`  cbBTC: ${cbBalance.toFixed(8)} BTC`);
  console.log(`  WBTC: ${wbBalance.toFixed(8)} BTC`);
  console.log(`  Total: ${totalBtc.toFixed(8)} BTC`);
  console.log(`  Current holding: ${holding}\n`);

  if (totalBtc < config.minTradeBtc) {
    const msg = `Total balance (${totalBtc.toFixed(8)} BTC) is below minimum trade size (${config.minTradeBtc} BTC)`;
    if (DRY_RUN) {
      console.warn(`⚠️  Warning: ${msg}`);
      console.warn(`   Bot will run in monitoring mode only (no swaps possible)`);
      stateManager.addActivity(`Warning: ${msg} - monitoring only`, "warning");
    } else {
      console.error(`❌ Error: ${msg}`);
      console.error(`   Please fund your wallet with at least ${config.minTradeBtc} BTC`);
      stateManager.setStatus("error");
      stateManager.addActivity(`Error: Insufficient balance (${totalBtc.toFixed(8)} BTC < ${config.minTradeBtc} BTC)`, "error");
      process.exit(1);
    }
  }

  // Initialize state manager
  stateManager.initialize(totalBtc, holding, cbBalance, wbBalance);

  let iteration = 0;
  let consecutiveErrors = 0;

  console.log("Starting main loop...\n");

  while (true) {
    try {
      iteration++;
      consecutiveErrors = 0; // Reset on success

      // Refresh balances to get current amounts
      const refreshed = await refreshBalancesAndHolding(connection, payer);
      cbBalance = refreshed.cbBalance;
      wbBalance = refreshed.wbBalance;
      totalBtc = refreshed.totalBtc;

      // Determine current token we're "in" (whichever has balance)
      // After a swap, we'll be in the opposite token
      if (cbBalance === 0 && wbBalance === 0) {
        if (DRY_RUN) {
          console.log(`[${new Date().toISOString()}] 💤 Monitoring mode: No balance to trade. Waiting...`);
          await sleep(config.pollIntervalMs);
          continue;
        } else {
          console.error("❌ Error: No BTC balance found. Exiting.");
          process.exit(1);
        }
      }

      // Determine which token we're currently holding (for quoting)
      // If both have balance, use the one with more (or cbBTC if equal)
      const currentToken = cbBalance >= wbBalance ? "CBBTC" : "WBTC";
      const currentBalance = currentToken === "CBBTC" ? cbBalance : wbBalance;
      holding = currentToken as Holding;

      // Get quote for MAX balance of current token in the swap direction
      // If holding cbBTC: quote cbBTC -> WBTC
      // If holding WBTC: quote WBTC -> cbBTC
      const fromMint = holding === "CBBTC" ? TOKENS.CBBTC.mint : TOKENS.WBTC.mint;
      const toMint = holding === "CBBTC" ? TOKENS.WBTC.mint : TOKENS.CBBTC.mint;
      const quoteAmountRaw = toRawAmount(
        currentBalance,
        holding === "CBBTC" ? TOKENS.CBBTC.decimals : TOKENS.WBTC.decimals
      );

      // Get quote for the actual swap direction (MAX balance)
      const swapQuote = await getDirectQuote(fromMint, toMint, quoteAmountRaw);

      // Also get standardized quote cbBTC -> WBTC for ratio calculation
      const ratioQuoteAmount = BigInt(1 * 10 ** TOKENS.CBBTC.decimals);
      const ratioQuote = await getDirectQuote(
        TOKENS.CBBTC.mint,
        TOKENS.WBTC.mint,
        ratioQuoteAmount
      );

      // Calculate actual swap amounts from MAX balance quote
      const swapInAmount = Number(swapQuote.inAmount) / 10 ** (holding === "CBBTC" ? TOKENS.CBBTC.decimals : TOKENS.WBTC.decimals);
      const swapOutAmount = Number(swapQuote.outAmount) / 10 ** (holding === "CBBTC" ? TOKENS.WBTC.decimals : TOKENS.CBBTC.decimals);

      // Calculate ratio from ACTUAL quote (not standardized)
      // This gives us the real ratio for the actual trade amount
      let actualRatio: number;
      if (holding === "CBBTC") {
        // Quote is cbBTC → WBTC, ratio is outAmount/inAmount
        actualRatio = swapOutAmount / swapInAmount; // WBTC/cbBTC
      } else {
        // Quote is WBTC → cbBTC, need to reverse for comparison
        // If 1 WBTC → X cbBTC, then ratio (WBTC/cbBTC) = 1/X
        actualRatio = swapInAmount / swapOutAmount; // WBTC/cbBTC (reversed)
      }

      // Also get standardized quote for display/reference
      const ratioInAmount = Number(ratioQuote.inAmount) / 10 ** TOKENS.CBBTC.decimals;
      const ratioOutAmount = Number(ratioQuote.outAmount) / 10 ** TOKENS.WBTC.decimals;
      const standardizedRatio = ratioOutAmount / ratioInAmount; // WBTC/cbBTC

      // Decide action based on ACTUAL ratio (from MAX balance quote)
      const action = decideAction(actualRatio, holding === "CBBTC", config);

      const timestamp = new Date().toISOString();
      const actualSpread = Math.abs(actualRatio - 1);
      const tokenGainPercent = ((swapOutAmount - swapInAmount) / swapInAmount) * 100;
      const spreadPercent = actualSpread * 100;
      const isCheaper = actualRatio > 1 ? "cbBTC" : "WBTC";
      const spreadEmoji = spreadPercent >= config.upperThreshold * 100 ? "💰" : spreadPercent <= config.neutralBand * 100 ? "⚖️" : "📊";
      const gainEmoji = tokenGainPercent > 0 ? "📈" : tokenGainPercent < 0 ? "📉" : "➡️";
      
      // Update state manager
      stateManager.updateIteration({
        iteration,
        holding,
        cbBalance,
        wbBalance,
        totalBtc,
        ratio: actualRatio,
        spread: actualRatio - 1, // Signed spread
        action: action.type,
        consecutiveErrors,
      });

      console.log(`\n[${timestamp}] 🔄 Iteration #${iteration}`);
      console.log(`  💼 Holding: ${holding === "CBBTC" ? "🟡 cbBTC" : "🟠 WBTC"} (${currentBalance.toFixed(8)} BTC)`);
      console.log(`  ${spreadEmoji} Spread: ${spreadPercent >= 0 ? '+' : ''}${spreadPercent.toFixed(4)}% | ${isCheaper === "cbBTC" ? "🟡 cbBTC cheaper" : "🟠 WBTC cheaper"}`);
      console.log(`  ${gainEmoji} Quote: ${swapInAmount.toFixed(8)} ${holding} → ${swapOutAmount.toFixed(8)} ${holding === "CBBTC" ? "WBTC" : "cbBTC"} (${tokenGainPercent >= 0 ? '+' : ''}${tokenGainPercent.toFixed(4)}%)`);
      console.log(`  📊 Ratio: ${actualRatio.toFixed(6)} WBTC/cbBTC | 💵 Balances: 🟡 ${cbBalance.toFixed(8)} | 🟠 ${wbBalance.toFixed(8)}`);
      console.log(`  ${action.type === "SWAP" ? "🔄" : "⏸️"} Action: ${action.type}`);

      // Kill-switch: Check for extreme spreads (possible depeg)
      if (actualSpread > config.extremeSpreadThreshold) {
        const msg = `Kill-switch: Extreme spread detected (${(actualSpread * 100).toFixed(2)}% > ${(config.extremeSpreadThreshold * 100).toFixed(2)}%)`;
        console.log(`  🚨 ${msg}`);
        console.log(`  ⚠️  Possible depeg detected. Skipping all trades for safety.`);
        stateManager.addActivity(msg, "warning");
        await sleep(config.pollIntervalMs);
        continue;
      }

      if (action.type === "HOLD") {
        console.log(`  ⏸️  Holding position (already optimal)\n`);
        await sleep(config.pollIntervalMs);
        continue;
      }

      // Swap 100% of current token (MAX balance)
      const amountToTrade = currentBalance;

      if (amountToTrade < config.minTradeBtc) {
        const msg = `Trade amount (${amountToTrade.toFixed(8)} BTC) below minimum (${config.minTradeBtc} BTC)`;
        console.log(`  ⚠️  ${msg}. Skipping.\n`);
        stateManager.addActivity(msg, "warning");
        await sleep(config.pollIntervalMs);
        continue;
      }

      // Use the quote we already fetched (for MAX balance)
      const amountRaw = quoteAmountRaw;

      if (DRY_RUN) {
        const gainBtc = swapOutAmount - swapInAmount;
        console.log(`  🔒 [DRY RUN] Would swap: ${amountToTrade.toFixed(8)} ${holding} → ${swapOutAmount.toFixed(8)} ${holding === "CBBTC" ? "WBTC" : "cbBTC"}`);
        console.log(`  🔒 [DRY RUN] Gain: ${tokenGainPercent >= 0 ? '+' : ''}${tokenGainPercent.toFixed(4)}% | Slippage: ${config.slippageBps / 100}%\n`);
        
        // Record dry-run trade
        stateManager.recordTrade({
          type: "DRY_RUN_SWAP",
          from: holding,
          to: holding === "CBBTC" ? "WBTC" : "cbBTC",
          amount: amountToTrade,
          gain: gainBtc,
        });
        stateManager.addActivity(`[DRY RUN] Would swap ${amountToTrade.toFixed(8)} ${holding} → ${swapOutAmount.toFixed(8)} ${holding === "CBBTC" ? "WBTC" : "cbBTC"}`, "info");
      } else {
        console.log(`  🔄 Executing swap: ${amountToTrade.toFixed(8)} ${holding} → ${swapOutAmount.toFixed(8)} ${holding === "CBBTC" ? "WBTC" : "cbBTC"}`);
        console.log(`  💰 Expected gain: ${tokenGainPercent >= 0 ? '+' : ''}${tokenGainPercent.toFixed(4)}%`);

        try {
          // Pass the quote we already fetched (from Lite API)
          const signature = await executeSwap({
            inputMint: fromMint,
            outputMint: toMint,
            amountIn: amountRaw,
            slippageBps: config.slippageBps,
            quote: swapQuote, // Use the quote we already have
          });

          console.log(`  ✅ Swap executed!`);
          console.log(`  🔗 https://solscan.io/tx/${signature}`);

          // Wait a bit for transaction to settle
          await sleep(2000);

          // Refresh balances
          const refreshed = await refreshBalancesAndHolding(connection, payer);
          const oldTotalBtc = totalBtc;
          holding = refreshed.holding;
          cbBalance = refreshed.cbBalance;
          wbBalance = refreshed.wbBalance;
          totalBtc = refreshed.totalBtc;
          const actualGain = totalBtc - oldTotalBtc;

          console.log(`  📈 Updated: 🟡 ${cbBalance.toFixed(8)} cbBTC | 🟠 ${wbBalance.toFixed(8)} WBTC | Total: ${totalBtc.toFixed(8)} BTC`);
          console.log(`  💼 New holding: ${holding === "CBBTC" ? "🟡 cbBTC" : "🟠 WBTC"}\n`);
          
          // Record successful trade
          stateManager.recordTrade({
            type: "SWAP",
            from: holding === "CBBTC" ? "WBTC" : "CBBTC", // Previous holding
            to: holding,
            amount: amountToTrade,
            gain: actualGain,
            signature,
          });
          stateManager.addActivity(`Swap executed: ${amountToTrade.toFixed(8)} → ${totalBtc.toFixed(8)} BTC (+${actualGain.toFixed(8)})`, "success");
          
          consecutiveErrors = 0; // Reset error counter on successful swap
        } catch (swapError: any) {
          consecutiveErrors++;
          const errorMsg = `Swap failed: ${swapError.message || swapError}`;
          console.error(`  ❌ ${errorMsg}`);
          stateManager.addActivity(errorMsg, "error");
          stateManager.setErrorCount(consecutiveErrors);
          
          if (consecutiveErrors >= config.maxConsecutiveErrors) {
            const killMsg = `Kill-switch: Too many consecutive errors (${consecutiveErrors}/${config.maxConsecutiveErrors})`;
            console.error(`\n🚨 ${killMsg}`);
            console.error(`   Backing off for ${config.errorBackoffMs}ms before retrying...`);
            stateManager.addActivity(killMsg, "warning");
            await sleep(config.errorBackoffMs);
            consecutiveErrors = 0; // Reset after backoff
            stateManager.setErrorCount(0);
          } else {
            console.log(`  ⏸️  Continuing to next iteration... (${consecutiveErrors}/${config.maxConsecutiveErrors} errors)\n`);
          }
        }
      }

      await sleep(config.pollIntervalMs);
    } catch (error: any) {
      consecutiveErrors++;
      const errorMsg = `Error in iteration #${iteration}: ${error.message || error}`;
      console.error(`❌ ${errorMsg}`);
      stateManager.addActivity(errorMsg, "error");
      stateManager.setErrorCount(consecutiveErrors);

      if (consecutiveErrors >= config.maxConsecutiveErrors) {
        const killMsg = `Kill-switch: Too many consecutive errors (${consecutiveErrors}/${config.maxConsecutiveErrors})`;
        console.error(`\n🚨 ${killMsg}`);
        console.error(`   Backing off for ${config.errorBackoffMs}ms before retrying...`);
        stateManager.addActivity(killMsg, "warning");
        await sleep(config.errorBackoffMs);
        consecutiveErrors = 0; // Reset after backoff
        stateManager.setErrorCount(0);
      } else {
        console.log(`Retrying in ${config.pollIntervalMs}ms... (${consecutiveErrors}/${config.maxConsecutiveErrors} errors)\n`);
        await sleep(config.pollIntervalMs);
      }
    }
  }
}

main().catch((error) => {
  console.error("❌ Fatal error:", error);
  process.exit(1);
});

