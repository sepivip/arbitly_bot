/**
 * Bot logic adapted for Netlify serverless environment
 * Runs a single iteration of the mean reversion bot
 */

import { PublicKey } from "@solana/web3.js";
import { getAssociatedTokenAddressSync, getAccount } from "@solana/spl-token";
import { initConnectionAndPayer, getConnection, getPayer } from "../config/program";
import { TOKENS } from "../constant/address";
import { getDirectQuote } from "../strategy/priceService";
import { decideAction } from "../strategy/meanReversion";
import { Holding } from "../strategy/types";
import { executeSwap } from "../execution/executeSwap";
import { loadMeanReversionConfig } from "../config/meanReversion";
import * as dbService from "../db/service";

// Load configuration
let config: ReturnType<typeof loadMeanReversionConfig>;
try {
  config = loadMeanReversionConfig();
} catch (error: any) {
  console.error("Failed to load configuration:", error.message);
  throw error;
}

const DRY_RUN = process.env.DRY_RUN === "true" || process.env.DRY_RUN === "1";

/**
 * Get token balance in human-readable units
 */
async function getTokenBalance(mint: PublicKey, decimals: number): Promise<number> {
  try {
    const ata = getAssociatedTokenAddressSync(mint, payer.publicKey);
    const accountInfo = await getAccount(connection, ata);
    return Number(accountInfo.amount) / 10 ** decimals;
  } catch (error: any) {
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
async function refreshBalancesAndHolding(): Promise<{ holding: Holding; cbBalance: number; wbBalance: number; totalBtc: number }> {
  const connection = getConnection();
  const payer = getPayer();
  const [cbBalance, wbBalance] = await Promise.all([
    getTokenBalance(TOKENS.CBBTC.mint, TOKENS.CBBTC.decimals),
    getTokenBalance(TOKENS.WBTC.mint, TOKENS.WBTC.decimals),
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
 * Run a single bot iteration
 */
export async function runBotIteration(): Promise<void> {
  // Initialize connection and payer first
  await initConnectionAndPayer();
  const connection = getConnection();
  const payer = getPayer();
  
  // Get or initialize state
  let state = await dbService.getBotState();
  let iteration = state ? state.iteration + 1 : 1;
  let consecutiveErrors = state ? state.consecutiveErrors : 0;

  // Get current balances
  const refreshed = await refreshBalancesAndHolding();
  let holding: Holding = refreshed.holding;
  let cbBalance = refreshed.cbBalance;
  let wbBalance = refreshed.wbBalance;
  let totalBtc = refreshed.totalBtc;

  // Initialize if first run
  if (!state) {
    if (totalBtc < config.minTradeBtc) {
      throw new Error(`Insufficient balance: ${totalBtc.toFixed(8)} BTC < ${config.minTradeBtc} BTC`);
    }
    await dbService.storeActivity({
      message: "Bot started",
      type: "info",
    });
  }

  const initialBtc = state?.initialBtc || totalBtc;

  try {
    consecutiveErrors = 0; // Reset on success

    if (cbBalance === 0 && wbBalance === 0) {
      throw new Error("No BTC balance found");
    }

    // Determine current token
    const currentToken = cbBalance >= wbBalance ? "CBBTC" : "WBTC";
    const currentBalance = currentToken === "CBBTC" ? cbBalance : wbBalance;
    holding = currentToken as Holding;

    // Get quote
    const fromMint = holding === "CBBTC" ? TOKENS.CBBTC.mint : TOKENS.WBTC.mint;
    const toMint = holding === "CBBTC" ? TOKENS.WBTC.mint : TOKENS.CBBTC.mint;
    const quoteAmountRaw = toRawAmount(
      currentBalance,
      holding === "CBBTC" ? TOKENS.CBBTC.decimals : TOKENS.WBTC.decimals
    );

    const swapQuote = await getDirectQuote(fromMint, toMint, quoteAmountRaw);

    // Calculate ratio and spread
    const swapInAmount = Number(swapQuote.inAmount) / 10 ** (holding === "CBBTC" ? TOKENS.CBBTC.decimals : TOKENS.WBTC.decimals);
    const swapOutAmount = Number(swapQuote.outAmount) / 10 ** (holding === "CBBTC" ? TOKENS.WBTC.decimals : TOKENS.CBBTC.decimals);

    let actualRatio: number;
    if (holding === "CBBTC") {
      actualRatio = swapOutAmount / swapInAmount;
    } else {
      actualRatio = swapInAmount / swapOutAmount;
    }

    const actualSpread = Math.abs(actualRatio - 1);
    const action = decideAction(actualRatio, holding, config);

    // Update state in database
    await dbService.updateBotState({
      status: "running",
      startTime: state?.startTime || new Date(),
      iteration,
      holding,
      cbBalance,
      wbBalance,
      totalBtc,
      initialBtc,
      ratio: actualRatio,
      spread: actualRatio - 1,
      action: action.type,
      consecutiveErrors: 0,
    });

    // Check kill-switch
    if (actualSpread > config.extremeSpreadThreshold) {
      await dbService.storeActivity({
        message: `Kill-switch: Extreme spread detected (${(actualSpread * 100).toFixed(2)}%)`,
        type: "warning",
      });
      return;
    }

    if (action.type === "HOLD") {
      return;
    }

    const amountToTrade = currentBalance;
    if (amountToTrade < config.minTradeBtc) {
      await dbService.storeActivity({
        message: `Trade amount (${amountToTrade.toFixed(8)} BTC) below minimum`,
        type: "warning",
      });
      return;
    }

    // Execute swap
    if (DRY_RUN) {
      const gainBtc = swapOutAmount - swapInAmount;
      await dbService.storeTrade({
        type: "DRY_RUN_SWAP",
        from: holding,
        to: holding === "CBBTC" ? "WBTC" : "cbBTC",
        amount: amountToTrade,
        gain: gainBtc,
      });
      await dbService.storeActivity({
        message: `[DRY RUN] Would swap ${amountToTrade.toFixed(8)} ${holding} → ${swapOutAmount.toFixed(8)} ${holding === "CBBTC" ? "WBTC" : "cbBTC"}`,
        type: "info",
      });
    } else {
      try {
        const signature = await executeSwap({
          inputMint: fromMint,
          outputMint: toMint,
          amountIn: quoteAmountRaw,
          slippageBps: config.slippageBps,
          quote: swapQuote,
        });

        // Refresh balances after swap
        const refreshed = await refreshBalancesAndHolding();
        const oldTotalBtc = totalBtc;
        totalBtc = refreshed.totalBtc;
        const actualGain = totalBtc - oldTotalBtc;

        await dbService.storeTrade({
          type: "SWAP",
          from: holding === "CBBTC" ? "WBTC" : "CBBTC",
          to: holding,
          amount: amountToTrade,
          gain: actualGain,
          signature,
        });

        await dbService.storeActivity({
          message: `Swap executed: ${amountToTrade.toFixed(8)} → ${totalBtc.toFixed(8)} BTC (+${actualGain.toFixed(8)}) | TX: ${signature}`,
          type: "success",
        });
      } catch (swapError: any) {
        consecutiveErrors++;
        await dbService.storeActivity({
          message: `Swap failed: ${swapError.message || swapError}`,
          type: "error",
        });

        if (consecutiveErrors >= config.maxConsecutiveErrors) {
          await dbService.storeActivity({
            message: `Kill-switch: Too many consecutive errors (${consecutiveErrors}/${config.maxConsecutiveErrors})`,
            type: "warning",
          });
        }
      }
    }
  } catch (error: any) {
    consecutiveErrors++;
    await dbService.storeActivity({
      message: `Error in iteration #${iteration}: ${error.message || error}`,
      type: "error",
    });

    await dbService.updateBotState({
      status: consecutiveErrors >= config.maxConsecutiveErrors ? "error" : "running",
      startTime: state?.startTime || new Date(),
      iteration,
      holding,
      cbBalance,
      wbBalance,
      totalBtc,
      initialBtc,
      ratio: 1.0,
      spread: 0,
      action: "ERROR",
      consecutiveErrors,
    });

    throw error;
  }
}

