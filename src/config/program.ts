import NodeWallet from "@coral-xyz/anchor/dist/cjs/nodewallet.js";
import { bs58 } from "@coral-xyz/anchor/dist/cjs/utils/bytes.js";
import { Connection, Keypair } from "@solana/web3.js";
import { mainnetPRC, privateKey } from "./loadEnv";

const connection = new Connection(mainnetPRC, "processed")
const payer = Keypair.fromSecretKey(bs58.decode(privateKey));

// Note: program is not exported here to avoid JSON import issues in ES modules
// The bot only needs connection and payer, which don't require the program
export {
    payer,
    connection
}