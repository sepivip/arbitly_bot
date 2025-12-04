import { readFileSync } from "fs";
import { join, dirname } from "path";
import { MeanReversionConfig } from "../strategy/types";

export interface MeanReversionBotConfig extends MeanReversionConfig {
  pollIntervalMs: number;
  tradeFraction: number;
  minTradeBtc: number;
  slippageBps: number;
  extremeSpreadThreshold: number;
  maxConsecutiveErrors: number;
  errorBackoffMs: number;
}

// Get __dirname equivalent for ES modules
function getDirname(): string {
  // CommonJS environment (local development)
  if (typeof __dirname !== 'undefined') {
    return __dirname;
  }
  // ES module environment (Netlify Functions) - handled separately
  // Fallback to process.cwd() for local development
  return process.cwd();
}

// Resolve config path - works with both ts-node, compiled JS, and ES modules
function getConfigPath(): string {
  const currentDir = getDirname();
  const cwd = process.cwd();
  
  // Try multiple possible paths (Netlify functions run from /var/task)
  const possiblePaths = [
    join(cwd, "config", "meanReversion.config.json"),
    join(cwd, "..", "config", "meanReversion.config.json"),
    join("/var/task", "config", "meanReversion.config.json"), // Netlify function path
    join("/var/task", "..", "config", "meanReversion.config.json"),
    join(currentDir, "../../config/meanReversion.config.json"),
    join(currentDir, "../../../config/meanReversion.config.json"),
    join(currentDir, "../config/meanReversion.config.json"),
    join(currentDir, "config/meanReversion.config.json"),
  ];
  
  for (const path of possiblePaths) {
    try {
      readFileSync(path, "utf-8");
      console.log(`Config file found at: ${path}`);
      return path;
    } catch (err) {
      // Try next path
    }
  }
  
  // If none found, return the most likely one (will throw error with helpful message)
  const defaultPath = join(cwd, "config", "meanReversion.config.json");
  console.error(`Config file not found. Tried paths: ${possiblePaths.join(", ")}`);
  return defaultPath;
}

const CONFIG_PATH = getConfigPath();

/**
 * Loads and validates the mean reversion bot configuration
 */
// Default config (used as fallback if file not found)
const DEFAULT_CONFIG: MeanReversionBotConfig = {
  upperThreshold: 0.0015,
  lowerThreshold: 0.0015,
  neutralBand: 0.001,
  pollIntervalMs: 5000,
  tradeFraction: 0.5,
  minTradeBtc: 0.001,
  slippageBps: 1,
  extremeSpreadThreshold: 0.01,
  maxConsecutiveErrors: 5,
  errorBackoffMs: 60000,
};

export function loadMeanReversionConfig(): MeanReversionBotConfig {
  try {
    let configFile: string;
    try {
      configFile = readFileSync(CONFIG_PATH, "utf-8");
    } catch (fileError: any) {
      // If file not found, use default config (common in Netlify functions)
      console.warn(`Config file not found at ${CONFIG_PATH}, using defaults`);
      return DEFAULT_CONFIG;
    }
    const config = JSON.parse(configFile) as Partial<MeanReversionBotConfig>;

    // Validate required fields
    const errors: string[] = [];

    if (typeof config.upperThreshold !== "number" || config.upperThreshold <= 0) {
      errors.push("upperThreshold must be a positive number");
    }
    if (typeof config.lowerThreshold !== "number" || config.lowerThreshold <= 0) {
      errors.push("lowerThreshold must be a positive number");
    }
    if (typeof config.neutralBand !== "number" || config.neutralBand < 0) {
      errors.push("neutralBand must be a non-negative number");
    }
    if (typeof config.pollIntervalMs !== "number" || config.pollIntervalMs < 1000) {
      errors.push("pollIntervalMs must be at least 1000ms");
    }
    if (typeof config.tradeFraction !== "number" || config.tradeFraction <= 0 || config.tradeFraction > 1) {
      errors.push("tradeFraction must be between 0 and 1");
    }
    if (typeof config.minTradeBtc !== "number" || config.minTradeBtc <= 0) {
      errors.push("minTradeBtc must be a positive number");
    }
    if (typeof config.slippageBps !== "number" || config.slippageBps < 0 || config.slippageBps > 10000) {
      errors.push("slippageBps must be between 0 and 10000 (0-100%)");
    }
    if (typeof config.extremeSpreadThreshold !== "number" || config.extremeSpreadThreshold <= 0) {
      errors.push("extremeSpreadThreshold must be a positive number");
    }
    if (typeof config.maxConsecutiveErrors !== "number" || config.maxConsecutiveErrors < 1) {
      errors.push("maxConsecutiveErrors must be at least 1");
    }
    if (typeof config.errorBackoffMs !== "number" || config.errorBackoffMs < 0) {
      errors.push("errorBackoffMs must be a non-negative number");
    }

    if (errors.length > 0) {
      throw new Error(`Configuration validation failed:\n${errors.map(e => `  - ${e}`).join("\n")}`);
    }

    // Ensure neutralBand is reasonable compared to thresholds
    if (config.neutralBand! >= config.upperThreshold! || config.neutralBand! >= config.lowerThreshold!) {
      throw new Error("neutralBand must be smaller than both upperThreshold and lowerThreshold");
    }

    return config as MeanReversionBotConfig;
  } catch (error: any) {
    if (error.code === "ENOENT") {
      throw new Error(`Configuration file not found at: ${CONFIG_PATH}\nPlease create the config file.`);
    }
    throw error;
  }
}

/**
 * Validates the configuration without throwing (for testing)
 */
export function validateConfig(): { valid: boolean; errors: string[] } {
  try {
    loadMeanReversionConfig();
    return { valid: true, errors: [] };
  } catch (error: any) {
    return { valid: false, errors: [error.message] };
  }
}

