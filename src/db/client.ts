/**
 * Neon DB client setup
 * Supports both Netlify DB and standalone Neon databases
 * Uses connection pooling for serverless environments
 */

import { neon } from '@neondatabase/serverless';
import { drizzle } from 'drizzle-orm/neon-http';
import * as schema from './schema';

// Get database URL from environment (Netlify.env for Netlify, process.env for local)
function getDatabaseUrl(): string {
  let databaseUrl: string | undefined;
  
  // Check if we're in Netlify environment
  if (typeof Netlify !== 'undefined' && Netlify?.env) {
    // Try NETLIFY_DATABASE_URL first (Netlify DB convention), then DATABASE_URL
    databaseUrl = Netlify.env.get('NETLIFY_DATABASE_URL') || Netlify.env.get('DATABASE_URL');
  } else {
    databaseUrl = process.env.DATABASE_URL || process.env.NETLIFY_DATABASE_URL;
  }

  if (!databaseUrl) {
    throw new Error('DATABASE_URL or NETLIFY_DATABASE_URL environment variable is required');
  }

  return databaseUrl;
}

// Create Neon HTTP client (optimized for serverless)
// Use pooled connection for better performance in serverless
const databaseUrl = getDatabaseUrl();
const sql = neon(databaseUrl, {
  fetchConnectionCache: true, // Enable connection caching for better performance
});

// Create Drizzle ORM instance with proper configuration
export const db = drizzle(sql, { 
  schema,
  // Ensure proper query formatting for Neon HTTP
  logger: false, // Disable logging in production
});

// Export schema for use in other files
export { schema };

