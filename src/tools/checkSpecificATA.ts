/**
 * Check specific ATA addresses for balances
 * Run with: npm run check-specific-ata
 */

import { Connection, PublicKey } from "@solana/web3.js";
import { getAccount, getMint, unpackAccount } from "@solana/spl-token";
import { getConnection } from "../config/program";

const TSLAX_ATA = "9q8aHWfvozJzfv8x5Cuk5K9RLiiMiDCNQQxE7Fy5ww3p";
const TSLAR_ATA = "GT5ZiShZHUcZ2PzgEioZWPcj1hUkwm94ezUXVSa82J9Z";

const TSLAX_MINT = "XsDoVfqeBukxuZHWhdvWHBhgEHjGNst4MLodqsJHzoB";
const TSLAR_MINT = "FJug3z58gssSTDhVNkTse5fP8GRZzuidf9SRtfB2RhDe";

async function checkSpecificATA() {
  const connection = await getConnection();
  
  console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
  console.log("🔍 Checking Specific ATA Addresses");
  console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n");

  // Check TSLAx ATA
  console.log("TSLAx ATA:");
  console.log(`  Address: ${TSLAX_ATA}`);
  console.log(`  Expected Mint: ${TSLAX_MINT}`);
  await checkATA(connection, TSLAX_ATA, TSLAX_MINT, "TSLAx");

  console.log("\n");

  // Check TSLAr ATA
  console.log("TSLAr ATA:");
  console.log(`  Address: ${TSLAR_ATA}`);
  console.log(`  Expected Mint: ${TSLAR_MINT}`);
  await checkATA(connection, TSLAR_ATA, TSLAR_MINT, "TSLAr");

  console.log("\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
}

async function checkATA(
  connection: Connection,
  ataAddress: string,
  expectedMint: string,
  tokenName: string
) {
  try {
    const ata = new PublicKey(ataAddress);
    
    // First, try to get account info directly
    const accountInfo = await connection.getAccountInfo(ata);
    
    if (!accountInfo) {
      console.log(`  ❌ Account does not exist at this address`);
      return;
    }
    
    console.log(`  ✅ Account exists`);
    console.log(`  Account owner program: ${accountInfo.owner.toBase58()}`);
    console.log(`  Account data length: ${accountInfo.data.length} bytes`);
    
    // Check if it's a token account (SPL Token program)
    const TOKEN_PROGRAM_ID = new PublicKey("TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA");
    const TOKEN_2022_PROGRAM_ID = new PublicKey("TokenzQdBNbLqP5VEhdkAS6EPFLC1PHnBqCXEpPxuEb");
    
    if (accountInfo.owner.equals(TOKEN_PROGRAM_ID) || accountInfo.owner.equals(TOKEN_2022_PROGRAM_ID)) {
      console.log(`  ✅ This is a valid SPL Token account`);
      
      // Parse Token-2022 account manually
      try {
        // Token-2022 account structure:
        // - First 32 bytes: mint
        // - Next 32 bytes: owner
        // - Next 8 bytes: amount (BigInt, little-endian)
        const accountInfo = await connection.getAccountInfo(ata);
        if (!accountInfo || !accountInfo.data) {
          throw new Error("No account data");
        }
        
        const data = accountInfo.data;
        const mintBytes = data.slice(0, 32);
        const ownerBytes = data.slice(32, 64);
        const amountBytes = data.slice(64, 72);
        
        const mint = new PublicKey(mintBytes);
        const owner = new PublicKey(ownerBytes);
        
        // Parse amount as BigInt (little-endian)
        let amount = BigInt(0);
        for (let i = 0; i < 8; i++) {
          amount |= BigInt(data[64 + i]) << BigInt(i * 8);
        }
        
        // Get mint info to determine decimals
        let decimals = 8; // Default
        try {
          const mintInfo = await getMint(connection, mint);
          decimals = mintInfo.decimals;
        } catch (e) {
          console.log(`  ⚠️  Could not fetch mint info, using default 8 decimals`);
        }
        
        const balance = Number(amount) / 10 ** decimals;
        
        console.log(`  Mint: ${mint.toBase58()}`);
        console.log(`  Owner: ${owner.toBase58()}`);
        console.log(`  Balance: ${balance.toFixed(decimals)} ${tokenName}`);
        console.log(`  Raw amount: ${amount.toString()}`);
        
        // Verify mint matches expected
        if (mint.toBase58() !== expectedMint) {
          console.log(`  ⚠️  WARNING: Mint mismatch!`);
          console.log(`     Expected: ${expectedMint}`);
          console.log(`     Actual: ${mint.toBase58()}`);
        } else {
          console.log(`  ✅ Mint matches expected`);
        }
        
        // Check if this is the bot's wallet
        const { getPayer } = await import("../config/program");
        const payer = await getPayer();
        const botWallet = payer.publicKey.toBase58();
        
        if (owner.toBase58() === botWallet) {
          console.log(`  ✅ Owner matches bot wallet`);
        } else {
          console.log(`  ⚠️  Owner does NOT match bot wallet`);
          console.log(`     Bot wallet: ${botWallet}`);
          console.log(`     ATA owner: ${owner.toBase58()}`);
          console.log(`  💡 Tokens are in a different wallet!`);
        }
        
        // Links
        console.log(`\n  Solscan ATA: https://solscan.io/account/${ataAddress}`);
        console.log(`  Solscan Owner: https://solscan.io/account/${owner.toBase58()}`);
        
      } catch (tokenError: any) {
        console.log(`  ⚠️  Could not parse account: ${tokenError.message}`);
        console.log(`  💡 This is a Token-2022 account - manual parsing may be needed`);
      }
    } else {
      console.log(`  ⚠️  This is NOT a token account`);
      console.log(`     It's owned by: ${accountInfo.owner.toBase58()}`);
    }
    
  } catch (error: any) {
    const errorMsg = error.message || error.toString();
    console.log(`  ❌ Error: ${errorMsg}`);
    
    if (
      errorMsg.includes("could not find account") ||
      errorMsg.includes("TokenAccountNotFoundError") ||
      errorMsg.includes("Invalid param: could not find account")
    ) {
      console.log(`  ⚠️  Account does not exist at this address`);
    } else if (errorMsg.includes("TokenInvalidAccountOwnerError")) {
      console.log(`  ⚠️  Invalid token account owner - might not be a token account`);
    } else {
      console.log(`  💡 Unexpected error - check address is valid`);
    }
  }
}

checkSpecificATA().catch(console.error);

