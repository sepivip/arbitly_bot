/**
 * Neon DB client setup for Netlify Functions
 * Based on: https://neon.com/docs/guides/netlify-functions
 * Uses raw SQL queries with Neon serverless driver for reliability
 */

import { neon } from '@neondatabase/serverless';
import { drizzle } from 'drizzle-orm/neon-http';
import * as schema from './schema';

// Get database URL from environment (Netlify.env for Netlify, process.env for local)
function getDatabaseUrl(): string {
  let databaseUrl: string | undefined;
  
  // Check if we're in Netlify environment
  if (typeof (globalThis as any).Netlify !== 'undefined' && (globalThis as any).Netlify?.env) {
    // Try NETLIFY_DATABASE_URL first (pooled, for queries), then unpooled, then DATABASE_URL
    databaseUrl = (globalThis as any).Netlify.env.get('NETLIFY_DATABASE_URL') 
      || (globalThis as any).Netlify.env.get('NETLIFY_DATABASE_URL_UNPOOLED')
      || (globalThis as any).Netlify.env.get('DATABASE_URL');
  } else {
    databaseUrl = process.env.DATABASE_URL 
      || process.env.NETLIFY_DATABASE_URL 
      || process.env.NETLIFY_DATABASE_URL_UNPOOLED;
  }

  if (!databaseUrl) {
    throw new Error('DATABASE_URL or NETLIFY_DATABASE_URL environment variable is required');
  }

  return databaseUrl;
}

// Create Neon HTTP client (optimized for serverless)
// Following Neon's Netlify Functions guide: https://neon.com/docs/guides/netlify-functions
const databaseUrl = getDatabaseUrl();
export const sql = neon(databaseUrl);

// Create Drizzle ORM instance for schema management (migrations, etc.)
// Note: We use raw SQL for queries, Drizzle only for migrations
export const db = drizzle(sql, { schema });

// Export schema for use in other files
export { schema };

