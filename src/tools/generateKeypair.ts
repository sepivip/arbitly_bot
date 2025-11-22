import { Keypair } from "@solana/web3.js";
import { bs58 } from "@coral-xyz/anchor/dist/cjs/utils/bytes";

/**
 * Helper script to generate a new Solana keypair for the bot
 * Run with: npm run generate-keypair
 */
function main() {
  const keypair = Keypair.generate();
  const privateKeyBase58 = bs58.encode(keypair.secretKey);
  
  console.log("🔑 New keypair generated!");
  console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
  console.log("Public Key:", keypair.publicKey.toBase58());
  console.log("Private Key (base58):", privateKeyBase58);
  console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
  console.log("\n⚠️  IMPORTANT: Save this private key securely!");
  console.log("Add it to your .env file as:");
  console.log(`PRIVATE_KEY=${privateKeyBase58}`);
  console.log("\n💡 To fund this wallet, send SOL to:", keypair.publicKey.toBase58());
}

main();

