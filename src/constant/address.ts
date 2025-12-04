import { PublicKey } from "@solana/web3.js";

const STABLE_COIN = {
    usdc : "EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v",
    usdt : "Es9vMFrzaCERmJfrF4H2FYD4KCoNkY11McCe8BenwNYB"
}

const TOKENS = {
    USDC: {
        symbol: "USDC",
        mint: new PublicKey("EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v"),
        decimals: 6,
    },
    USDT: {
        symbol: "USDT",
        mint: new PublicKey("Es9vMFrzaCERmJfrF4H2FYD4KCoNkY11McCe8BenwNYB"),
        decimals: 6,
    },
    CBBTC: {
        symbol: "cbBTC",
        mint: new PublicKey("cbbtcf3aa214zXHbiAZQwf4122FBYbraNdFqgw4iMij"),
        decimals: 8,
    },
    WBTC: {
        symbol: "WBTC",
        mint: new PublicKey("5XZw2LKTyrfvfiskJ78AMpackRjPcyCif1WhUsPDuVqQ"),
        decimals: 8,
    },
    TSLAX: {
        symbol: "TSLAx",
        mint: new PublicKey("XsDoVfqeBukxuZHWhdvWHBhgEHjGNst4MLodqsJHzoB"),
        decimals: 8,
    },
    TSLAR: {
        symbol: "TSLAr",
        mint: new PublicKey("FJug3z58gssSTDhVNkTse5fP8GRZzuidf9SRtfB2RhDe"),
        decimals: 8,
    },
}

export {
    STABLE_COIN,
    TOKENS
}