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

// Lazy initialization to avoid errors at module load time
let _sql: ReturnType<typeof neon> | null = null;
let _db: ReturnType<typeof drizzle> | null = null;

function getSql() {
  if (!_sql) {
    const databaseUrl = getDatabaseUrl();
    _sql = neon(databaseUrl);
  }
  return _sql;
}

function getDb() {
  if (!_db) {
    _db = drizzle(getSql(), { schema });
  }
  return _db;
}

// Export sql as a template tag function
// Usage: sql`SELECT * FROM table` or sql`SELECT * FROM table WHERE id = ${id}`
export const sql = ((strings: TemplateStringsArray, ...values: any[]) => {
  const client = getSql();
  return client(strings, ...values);
}) as ReturnType<typeof neon>;

// Also export the client directly for cases where it's needed
export const db = new Proxy({} as ReturnType<typeof drizzle>, {
  get(target, prop) {
    return getDb()[prop as keyof typeof _db];
  }
});

// Export schema for use in other files
export { schema };

