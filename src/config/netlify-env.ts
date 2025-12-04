/**
 * Environment variable helper for Netlify
 * Works in both Netlify Functions and local development
 */

// Type guard to check if Netlify global exists
function isNetlifyEnvironment(): boolean {
  return typeof (globalThis as any).Netlify !== 'undefined';
}

// Get environment variable (works in both Netlify and local)
export function getEnv(key: string): string | undefined {
  // In Netlify Functions, use Netlify.env
  if (isNetlifyEnvironment()) {
    return (globalThis as any).Netlify.env.get(key);
  }
  // In local development, use process.env
  return process.env[key];
}

export function requireEnv(key: string): string {
  const value = getEnv(key);
  if (!value) {
    throw new Error(`Required environment variable ${key} is not set`);
  }
  return value;
}

