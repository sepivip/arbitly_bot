/**
 * Generic bot iteration for any trading pair
 */

import { PublicKey } from "@solana/web3.js";
import { getAssociatedTokenAddressSync, getAccount, getMint } from "@solana/spl-token";
import { getConnection, getPayer } from "../config/program";
import { getDirectQuote } from "../strategy/priceService";
import { decideAction } from "../strategy/meanReversion";
import { loadMeanReversionConfig } from "../config/meanReversion";
import * as dbService from "../db/service";
import { PairConfig } from "./pair-config";

const TOKEN_PROGRAM_ID = new PublicKey("TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA");
const TOKEN_2022_PROGRAM_ID = new PublicKey("TokenzQdBNbLqP5VEhdkAS6EPFLC1PHnBqCXEpPxuEb");

const DRY_RUN = process.env.DRY_RUN === "true" || process.env.DRY_RUN === "1";
const config = loadMeanReversionConfig();

/**
 * Get token balance in human-readable units
 * Handles both standard SPL Token and Token-2022 accounts
 */
async function getTokenBalance(mint: PublicKey, decimals: number, tokenSymbol?: string): Promise<number> {
  const connection = await getConnection();
  const payer = await getPayer();
  try {
    // First, check if the mint is Token-2022 by checking its owner program
    const mintInfo = await connection.getAccountInfo(mint);
    if (!mintInfo) {
      if (tokenSymbol) {
        console.log(`[Balance Check] ${tokenSymbol} - Mint account not found`);
      }
      return 0;
    }
    
    const isToken2022Mint = mintInfo.owner.equals(TOKEN_2022_PROGRAM_ID);
    
    // Calculate ATA based on the mint's program
    let ata: PublicKey;
    if (isToken2022Mint) {
      // For Token-2022, use TOKEN_2022_PROGRAM_ID
      ata = getAssociatedTokenAddressSync(mint, payer.publicKey, false, TOKEN_2022_PROGRAM_ID);
    } else {
      // For standard SPL Token, use default (TOKEN_PROGRAM_ID)
      ata = getAssociatedTokenAddressSync(mint, payer.publicKey);
    }
    
    if (tokenSymbol) {
      console.log(`[Balance Check] ${tokenSymbol} - ATA: ${ata.toBase58()}, Mint: ${mint.toBase58()}, Program: ${isToken2022Mint ? 'Token-2022' : 'SPL Token'}`);
    }
    
    // Check the account owner program to determine if it's Token-2022
    const accountInfo = await connection.getAccountInfo(ata);
    
    if (!accountInfo) {
      if (tokenSymbol) {
        console.log(`[Balance Check] ${tokenSymbol} - Account not found, returning 0`);
      }
      return 0;
    }
    
    const isToken2022 = accountInfo.owner.equals(TOKEN_2022_PROGRAM_ID);
    const isStandardToken = accountInfo.owner.equals(TOKEN_PROGRAM_ID);
    
    if (!isToken2022 && !isStandardToken) {
      if (tokenSymbol) {
        console.log(`[Balance Check] ${tokenSymbol} - Account is not a token account (owner: ${accountInfo.owner.toBase58()}), returning 0`);
      }
      return 0;
    }
    
    if (isToken2022) {
      // Token-2022 account: parse manually
      if (tokenSymbol) {
        console.log(`[Balance Check] ${tokenSymbol} - Detected Token-2022 account`);
      }
      
      const data = accountInfo.data;
      if (data.length < 72) {
        throw new Error(`Token-2022 account data too short: ${data.length} bytes`);
      }
      
      // Token-2022 account structure:
      // - First 32 bytes: mint
      // - Next 32 bytes: owner
      // - Next 8 bytes: amount (BigInt, little-endian)
      const amountBytes = data.slice(64, 72);
      let amount = BigInt(0);
      for (let i = 0; i < 8; i++) {
        amount |= BigInt(data[64 + i]) << BigInt(i * 8);
      }
      
      // Verify decimals match (get from mint if needed)
      let actualDecimals = decimals;
      try {
        const mintInfo = await getMint(connection, mint, undefined, TOKEN_2022_PROGRAM_ID);
        actualDecimals = mintInfo.decimals;
        if (tokenSymbol && actualDecimals !== decimals) {
          console.log(`[Balance Check] ${tokenSymbol} - Using mint decimals: ${actualDecimals} (config had ${decimals})`);
        }
      } catch (mintError) {
        if (tokenSymbol) {
          console.log(`[Balance Check] ${tokenSymbol} - Could not fetch mint info, using config decimals: ${decimals}`);
        }
      }
      
      const balance = Number(amount) / 10 ** actualDecimals;
      if (tokenSymbol) {
        console.log(`[Balance Check] ${tokenSymbol} - Balance (Token-2022): ${balance.toFixed(8)} (raw: ${amount.toString()})`);
      }
      return balance;
    } else {
      // Standard SPL Token: use getAccount
      try {
        const account = await getAccount(connection, ata);
        const balance = Number(account.amount) / 10 ** decimals;
        if (tokenSymbol) {
          console.log(`[Balance Check] ${tokenSymbol} - Balance (SPL Token): ${balance.toFixed(8)} (raw: ${account.amount.toString()})`);
        }
        return balance;
      } catch (standardError: any) {
        const errorMsg = standardError.message || standardError.toString();
        if (tokenSymbol) {
          console.log(`[Balance Check] ${tokenSymbol} - Error reading SPL Token account: ${errorMsg}`);
        }
        if (
          errorMsg.includes("could not find account") ||
          errorMsg.includes("TokenAccountNotFoundError") ||
          errorMsg.includes("Invalid param: could not find account")
        ) {
          if (tokenSymbol) {
            console.log(`[Balance Check] ${tokenSymbol} - Account not found, returning 0`);
          }
          return 0;
        }
        throw standardError;
      }
    }
  } catch (error: any) {
    const errorMsg = error.message || error.toString();
    if (tokenSymbol) {
      console.log(`[Balance Check] ${tokenSymbol} - Error: ${errorMsg}`);
    }
    if (
      errorMsg.includes("could not find account") ||
      errorMsg.includes("TokenAccountNotFoundError") ||
      errorMsg.includes("Invalid param: could not find account")
    ) {
      if (tokenSymbol) {
        console.log(`[Balance Check] ${tokenSymbol} - Account not found, returning 0`);
      }
      return 0;
    }
    throw error;
  }
}

/**
 * Convert amount to raw units
 */
function toRawAmount(amount: number, decimals: number): bigint {
  return BigInt(Math.round(amount * 10 ** decimals));
}

/**
 * Run a single iteration for a specific trading pair
 */
export async function runPairIteration(pairConfig: PairConfig): Promise<void> {
  const { pair, token1, token2, token1Symbol, token2Symbol } = pairConfig;
  
  // Get or initialize state for this pair
  let state = null;
  try {
    state = await dbService.getBotState(pair);
  } catch (dbError: any) {
    console.log(`[${pair}][Iteration 1] Could not load bot state (database not available): ${dbError.message || dbError}`);
  }
  let iteration = state ? state.iteration + 1 : 1;
  let consecutiveErrors = state ? state.consecutiveErrors : 0;

  // Get current balances
  console.log(`[${pair}][Iteration ${iteration}] Checking balances...`);
  console.log(`[${pair}][Iteration ${iteration}] Wallet: ${(await getPayer()).publicKey.toBase58()}`);
  console.log(`[${pair}][Iteration ${iteration}] Token1 (${token1Symbol}) Mint: ${token1.mint.toBase58()}`);
  console.log(`[${pair}][Iteration ${iteration}] Token2 (${token2Symbol}) Mint: ${token2.mint.toBase58()}`);
  let token1Balance: number;
  let token2Balance: number;
  
  try {
    [token1Balance, token2Balance] = await Promise.all([
      getTokenBalance(token1.mint, token1.decimals, token1Symbol),
      getTokenBalance(token2.mint, token2.decimals, token2Symbol),
    ]);
  } catch (balanceError: any) {
    const errorMsg = balanceError.message || balanceError.toString();
    console.error(`[${pair}][Iteration ${iteration}] Balance check failed: ${errorMsg}`);
    throw new Error(`Balance check failed for ${pair}: ${errorMsg}`);
  }

  const holding = token1Balance > token2Balance ? token1Symbol : token2Symbol;
  const totalBalance = token1Balance + token2Balance;
  
  console.log(`[${pair}][Iteration ${iteration}] Balances - ${token1Symbol}: ${token1Balance.toFixed(8)}, ${token2Symbol}: ${token2Balance.toFixed(8)}, Total: ${totalBalance.toFixed(8)}`);

  // Initialize if first run
  if (!state) {
    if (totalBalance < config.minTradeBtc) {
      try {
        await dbService.storeActivity({
          message: `[${pair}] Insufficient balance: ${totalBalance.toFixed(8)} < ${config.minTradeBtc}`,
          type: "warning",
        });
      } catch (dbError: any) {
        console.log(`[${pair}][Iteration ${iteration}] Insufficient balance but could not log to database`);
      }
      console.log(`[${pair}][Iteration ${iteration}] ⚠️ Insufficient balance: ${totalBalance.toFixed(8)} < ${config.minTradeBtc}`);
      return;
    }
    try {
      await dbService.storeActivity({
        message: `[${pair}] Bot started`,
        type: "info",
      });
    } catch (dbError: any) {
      console.log(`[${pair}][Iteration ${iteration}] Bot started but could not log to database`);
    }
  }

  const initialBalance = state?.initialBalance || totalBalance;

  try {
    consecutiveErrors = 0; // Reset on success

    if (token1Balance === 0 && token2Balance === 0) {
      throw new Error(`No ${pair} balance found`);
    }

    // Determine current token
    const currentToken = token1Balance >= token2Balance ? token1Symbol : token2Symbol;
    const currentBalance = currentToken === token1Symbol ? token1Balance : token2Balance;

    // Validate balance before requesting quote
    if (currentBalance <= 0) {
      throw new Error(`Invalid balance for ${pair}: ${currentToken} balance is ${currentBalance.toFixed(8)}`);
    }

    // Get quote
    const fromMint = currentToken === token1Symbol ? token1.mint : token2.mint;
    const toMint = currentToken === token1Symbol ? token2.mint : token1.mint;
    
    // Get actual decimals from mint (not config) to ensure correct calculations
    const connection = await getConnection();
    let fromDecimals: number;
    let toDecimals: number;
    
    // Determine which program ID to use for each mint (TSLA tokens are Token-2022)
    const fromMintProgramId = (currentToken === token1Symbol && token1Symbol === 'TSLAx') || (currentToken === token2Symbol && token2Symbol === 'TSLAr') 
      ? TOKEN_2022_PROGRAM_ID 
      : TOKEN_PROGRAM_ID;
    const toMintProgramId = (currentToken === token1Symbol && token2Symbol === 'TSLAr') || (currentToken === token2Symbol && token1Symbol === 'TSLAx')
      ? TOKEN_2022_PROGRAM_ID
      : TOKEN_PROGRAM_ID;
    
    try {
      const fromMintInfo = await getMint(connection, fromMint, undefined, fromMintProgramId);
      fromDecimals = fromMintInfo.decimals;
      console.log(`[${pair}][Iteration ${iteration}] From mint (${currentToken}) decimals (actual): ${fromDecimals} (config had ${currentToken === token1Symbol ? token1.decimals : token2.decimals})`);
    } catch (e) {
      fromDecimals = currentToken === token1Symbol ? token1.decimals : token2.decimals;
      console.log(`[${pair}][Iteration ${iteration}] Could not fetch fromMint decimals, using config: ${fromDecimals}`);
    }
    try {
      const toMintInfo = await getMint(connection, toMint, undefined, toMintProgramId);
      toDecimals = toMintInfo.decimals;
      const toTokenSymbol = currentToken === token1Symbol ? token2Symbol : token1Symbol;
      console.log(`[${pair}][Iteration ${iteration}] To mint (${toTokenSymbol}) decimals (actual): ${toDecimals} (config had ${currentToken === token1Symbol ? token2.decimals : token1.decimals})`);
    } catch (e) {
      toDecimals = currentToken === token1Symbol ? token2.decimals : token1.decimals;
      console.log(`[${pair}][Iteration ${iteration}] Could not fetch toMint decimals, using config: ${toDecimals}`);
    }
    
    const quoteAmountRaw = toRawAmount(currentBalance, fromDecimals);
    
    // Validate quote amount
    if (quoteAmountRaw <= BigInt(0)) {
      throw new Error(`Invalid quote amount for ${pair}: ${quoteAmountRaw.toString()} (from balance ${currentBalance.toFixed(8)} with ${fromDecimals} decimals)`);
    }

    console.log(`[${pair}][Iteration ${iteration}] Calling Jupiter API for quote: ${currentToken} → ${currentToken === token1Symbol ? token2Symbol : token1Symbol}`);
    console.log(`[${pair}][Iteration ${iteration}] Quote amount: ${currentBalance.toFixed(8)} ${currentToken} (${quoteAmountRaw.toString()} raw units)`);
    console.log(`[${pair}][Iteration ${iteration}] From Mint: ${fromMint.toBase58()}, To Mint: ${toMint.toBase58()}`);
    
    let swapQuote;
    try {
      swapQuote = await getDirectQuote(fromMint, toMint, quoteAmountRaw);
      console.log(`[${pair}][Iteration ${iteration}] Jupiter API response received`);
    } catch (quoteError: any) {
      const errorMsg = quoteError.message || quoteError.toString();
      console.error(`[${pair}][Iteration ${iteration}] Jupiter API quote failed: ${errorMsg}`);
      console.error(`[${pair}][Iteration ${iteration}] Quote request details:`, {
        fromMint: fromMint.toBase58(),
        toMint: toMint.toBase58(),
        amountRaw: quoteAmountRaw.toString(),
        currentBalance: currentBalance.toFixed(8),
        currentToken,
      });
      throw new Error(`Jupiter quote failed for ${pair}: ${errorMsg}`);
    }

    // Calculate ratio and spread
    const swapInAmount = Number(swapQuote.inAmount) / 10 ** fromDecimals;
    const swapOutAmount = Number(swapQuote.outAmount) / 10 ** toDecimals;

    console.log(`[${pair}][Iteration ${iteration}] Quote result: ${swapInAmount.toFixed(8)} ${currentToken} → ${swapOutAmount.toFixed(8)} ${currentToken === token1Symbol ? token2Symbol : token1Symbol}`);

    // Calculate ratio: always represents token1 -> token2 (how many token2 per 1 token1)
    // This is what decideAction expects
    // 
    // When swapping token1 → token2:
    //   Quote: X token1 → Y token2
    //   Ratio (token1 -> token2) = Y/X = swapOutAmount/swapInAmount ✅
    //
    // When swapping token2 → token1:
    //   Quote: X token2 → Y token1
    //   This gives us: Y token1 per X token2, or Y/X token1 per 1 token2
    //   To get token1 -> token2: 1 token1 = X/Y token2
    //   So ratio (token1 -> token2) = X/Y = swapInAmount/swapOutAmount
    let actualRatio: number;
    if (currentToken === token1Symbol) {
      // Swapping token1 -> token2: ratio = token2/token1 = outAmount/inAmount
      actualRatio = swapOutAmount / swapInAmount;
    } else {
      // Swapping token2 -> token1: quote gives token1/token2, need to invert for token1 -> token2
      // If 1 token2 -> Y token1, then 1 token1 -> 1/Y token2
      // So ratio (token1 -> token2) = 1 / (Y/1) = 1/Y = inAmount/outAmount
      actualRatio = swapInAmount / swapOutAmount;
    }

    const actualSpread = Math.abs(actualRatio - 1);
    console.log(`[${pair}][Iteration ${iteration}] Calculated ratio: ${actualRatio.toFixed(6)} (${token1Symbol}→${token2Symbol}, meaning 1 ${token1Symbol} = ${actualRatio.toFixed(6)} ${token2Symbol})`);
    console.log(`[${pair}][Iteration ${iteration}] Spread: ${(actualSpread * 100).toFixed(4)}%`);
    
    // Determine if holding token1 (true) or token2 (false)
    const holdingToken1 = currentToken === token1Symbol;
    const action = decideAction(actualRatio, holdingToken1, config);
    console.log(`[${pair}][Iteration ${iteration}] Decision: ${action.type}${action.type === "SWAP" ? ` (threshold: ${(config.upperThreshold * 100).toFixed(4)}%)` : ""}`);

    // Log quote information to activity log
    try {
      await dbService.storeActivity({
        message: `[${pair}] Quote: ${swapInAmount.toFixed(8)} ${currentToken} → ${swapOutAmount.toFixed(8)} ${currentToken === token1Symbol ? token2Symbol : token1Symbol} | Ratio: ${actualRatio.toFixed(6)} | Spread: ${(actualSpread * 100).toFixed(4)}% | Decision: ${action.type}`,
        type: "info",
      });
    } catch (dbError: any) {
      console.log(`[${pair}][Iteration ${iteration}] Could not store activity (database not available): ${dbError.message || dbError}`);
    }

    // Update state in database
    try {
      await dbService.updateBotState({
      pair,
      status: "running",
      startTime: state?.startTime || new Date(),
      iteration,
      holding: currentToken,
      token1Balance,
      token2Balance,
      totalBalance,
      initialBalance,
      ratio: actualRatio,
      spread: actualRatio - 1,
      action: action.type,
      consecutiveErrors: 0,
      });
    } catch (dbError: any) {
      console.log(`[${pair}][Iteration ${iteration}] Could not update bot state (database not available): ${dbError.message || dbError}`);
    }

    // Check kill-switch
    if (actualSpread > config.extremeSpreadThreshold) {
      try {
        await dbService.storeActivity({
          message: `[${pair}] Kill-switch: Extreme spread detected (${(actualSpread * 100).toFixed(2)}%)`,
          type: "warning",
        });
      } catch (dbError: any) {
        console.log(`[${pair}][Iteration ${iteration}] Kill-switch triggered but could not log to database`);
      }
      console.log(`[${pair}][Iteration ${iteration}] ⚠️ Kill-switch: Extreme spread detected (${(actualSpread * 100).toFixed(2)}%)`);
      return;
    }

    if (action.type === "HOLD") {
      const threshold = holdingToken1 ? config.upperThreshold : config.lowerThreshold;
      console.log(`[${pair}][Iteration ${iteration}] Holding - spread ${(actualSpread * 100).toFixed(4)}% below swap threshold ${(threshold * 100).toFixed(4)}%`);
      return;
    }

    const amountToTrade = currentBalance;
    if (amountToTrade < config.minTradeBtc) {
      try {
        await dbService.storeActivity({
          message: `[${pair}] Trade amount (${amountToTrade.toFixed(8)}) below minimum`,
          type: "warning",
        });
      } catch (dbError: any) {
        console.log(`[${pair}][Iteration ${iteration}] Trade amount below minimum but could not log to database`);
      }
      console.log(`[${pair}][Iteration ${iteration}] Trade amount (${amountToTrade.toFixed(8)}) below minimum (${config.minTradeBtc})`);
      return;
    }

    // Execute swap
    if (DRY_RUN) {
      const gain = swapOutAmount - swapInAmount;
      const targetToken = currentToken === token1Symbol ? token2Symbol : token1Symbol;
      console.log(`[${pair}][Iteration ${iteration}] [DRY RUN] Would execute swap: ${amountToTrade.toFixed(8)} ${currentToken} → ${swapOutAmount.toFixed(8)} ${targetToken}`);
      console.log(`[${pair}][Iteration ${iteration}] [DRY RUN] Estimated gain: ${gain >= 0 ? '+' : ''}${gain.toFixed(8)}`);
      console.log(`[${pair}][Iteration ${iteration}] [DRY RUN] Note: Swap not executed (DRY_RUN mode). Balances unchanged, so next iteration may make the same decision.`);
      
      // Store activity log FIRST (so it appears even if trade storage fails)
      try {
        await dbService.storeActivity({
          message: `[${pair}] 🔄 [DRY RUN] SWAP Decision: ${amountToTrade.toFixed(8)} ${currentToken} → ${swapOutAmount.toFixed(8)} ${targetToken} | Spread: ${(actualSpread * 100).toFixed(4)}% | Estimated Gain: ${gain >= 0 ? '+' : ''}${gain.toFixed(8)}`,
          type: "info",
        });
        console.log(`[${pair}][Iteration ${iteration}] ✅ Activity log stored for DRY RUN swap`);
      } catch (activityError: any) {
        console.log(`[${pair}][Iteration ${iteration}] ⚠️ Could not store activity log: ${activityError.message || activityError}`);
      }
      
      // Store trade record
      try {
        await dbService.storeTrade({
          pair,
          type: "DRY_RUN_SWAP",
          from: currentToken,
          to: targetToken,
          amount: amountToTrade,
          gain,
        });
        console.log(`[${pair}][Iteration ${iteration}] ✅ Trade record stored for DRY RUN swap`);
      } catch (tradeError: any) {
        console.log(`[${pair}][Iteration ${iteration}] ⚠️ Could not store trade record: ${tradeError.message || tradeError}`);
      }
    } else {
      const targetToken = currentToken === token1Symbol ? token2Symbol : token1Symbol;
      const estimatedGain = swapOutAmount - swapInAmount;
      
      // Log swap decision BEFORE executing
      console.log(`[${pair}][Iteration ${iteration}] ⚡ [LIVE] Executing swap: ${amountToTrade.toFixed(8)} ${currentToken} → ${swapOutAmount.toFixed(8)} ${targetToken}`);
      console.log(`[${pair}][Iteration ${iteration}] ⚡ [LIVE] Estimated gain: ${estimatedGain >= 0 ? '+' : ''}${estimatedGain.toFixed(8)}`);
      
      // Store activity log BEFORE executing swap
      try {
        await dbService.storeActivity({
          message: `[${pair}] ⚡ [LIVE] SWAP Decision: ${amountToTrade.toFixed(8)} ${currentToken} → ${swapOutAmount.toFixed(8)} ${targetToken} | Spread: ${(actualSpread * 100).toFixed(4)}% | Estimated Gain: ${estimatedGain >= 0 ? '+' : ''}${estimatedGain.toFixed(8)}`,
          type: "info",
        });
        console.log(`[${pair}][Iteration ${iteration}] ✅ Activity log stored for LIVE swap decision`);
      } catch (activityError: any) {
        console.log(`[${pair}][Iteration ${iteration}] ⚠️ Could not store activity log: ${activityError.message || activityError}`);
      }
      
      try {
        const { executeSwap } = await import("../execution/executeSwap");
        const signature = await executeSwap({
          inputMint: fromMint,
          outputMint: toMint,
          amountIn: quoteAmountRaw,
          slippageBps: config.slippageBps,
          quote: swapQuote,
        });
        console.log(`[${pair}][Iteration ${iteration}] ✅ Swap transaction sent: ${signature}`);

        // Refresh balances after swap
        const [newToken1Balance, newToken2Balance] = await Promise.all([
          getTokenBalance(token1.mint, token1.decimals),
          getTokenBalance(token2.mint, token2.decimals),
        ]);
        const newTotalBalance = newToken1Balance + newToken2Balance;
        const actualGain = newTotalBalance - totalBalance;

        // Store trade record
        try {
          await dbService.storeTrade({
            pair,
            type: "SWAP",
            from: currentToken,
            to: targetToken,
            amount: amountToTrade,
            gain: actualGain,
            signature,
          });
          console.log(`[${pair}][Iteration ${iteration}] ✅ Trade record stored for LIVE swap`);
        } catch (tradeError: any) {
          console.log(`[${pair}][Iteration ${iteration}] ⚠️ Could not store trade record: ${tradeError.message || tradeError}`);
        }

        // Store success activity log AFTER swap
        try {
          await dbService.storeActivity({
            message: `[${pair}] ✅ [LIVE] Swap EXECUTED: ${amountToTrade.toFixed(8)} ${currentToken} → ${newTotalBalance.toFixed(8)} total balance | Actual Gain: ${actualGain >= 0 ? '+' : ''}${actualGain.toFixed(8)} | TX: ${signature}`,
            type: "success",
          });
          console.log(`[${pair}][Iteration ${iteration}] ✅ Activity log stored for LIVE swap execution`);
        } catch (activityError: any) {
          console.log(`[${pair}][Iteration ${iteration}] ⚠️ Could not store success activity log: ${activityError.message || activityError}`);
        }
      } catch (swapError: any) {
        consecutiveErrors++;
        const errorMsg = swapError.message || swapError.toString();
        console.error(`[${pair}][Iteration ${iteration}] ❌ Swap execution failed: ${errorMsg}`);
        
        // Store error activity log
        try {
          await dbService.storeActivity({
            message: `[${pair}] ❌ [LIVE] Swap FAILED: ${amountToTrade.toFixed(8)} ${currentToken} → ${targetToken} | Error: ${errorMsg}`,
            type: "error",
          });
          console.log(`[${pair}][Iteration ${iteration}] ✅ Error activity log stored`);
        } catch (activityError: any) {
          console.log(`[${pair}][Iteration ${iteration}] ⚠️ Could not store error activity log: ${activityError.message || activityError}`);
        }

        // Check kill-switch
        if (consecutiveErrors >= config.maxConsecutiveErrors) {
          try {
            await dbService.storeActivity({
              message: `[${pair}] ⚠️ Kill-switch: Too many consecutive errors (${consecutiveErrors}/${config.maxConsecutiveErrors})`,
              type: "warning",
            });
            console.log(`[${pair}][Iteration ${iteration}] ⚠️ Kill-switch triggered`);
          } catch (killSwitchError: any) {
            console.log(`[${pair}][Iteration ${iteration}] ⚠️ Could not store kill-switch activity log: ${killSwitchError.message || killSwitchError}`);
          }
        }
      }
    }
  } catch (error: any) {
    consecutiveErrors++;
    try {
      await dbService.storeActivity({
        message: `[${pair}] Error in iteration #${iteration}: ${error.message || error}`,
        type: "error",
      });
    } catch (dbError: any) {
      console.error(`[${pair}][Iteration ${iteration}] Error occurred and could not log to database: ${error.message || error}`);
    }

    try {
      await dbService.updateBotState({
      pair,
      status: consecutiveErrors >= config.maxConsecutiveErrors ? "error" : "running",
      startTime: state?.startTime || new Date(),
      iteration,
      holding: token1Balance > token2Balance ? token1Symbol : token2Symbol,
      token1Balance,
      token2Balance,
      totalBalance,
      initialBalance,
      ratio: 1.0,
      spread: 0,
      action: "ERROR",
      consecutiveErrors,
      });
    } catch (dbError: any) {
      console.error(`[${pair}][Iteration ${iteration}] Could not update error state in database`);
    }

    throw error;
  }
}

