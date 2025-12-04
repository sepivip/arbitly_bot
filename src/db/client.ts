/**
 * Neon DB client setup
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
    databaseUrl = Netlify.env.get('DATABASE_URL');
  } else {
    databaseUrl = process.env.DATABASE_URL;
  }

  if (!databaseUrl) {
    throw new Error('DATABASE_URL environment variable is required');
  }

  return databaseUrl;
}

// Create Neon HTTP client (optimized for serverless)
const sql = neon(getDatabaseUrl());

// Create Drizzle ORM instance
export const db = drizzle(sql, { schema });

// Export schema for use in other files
export { schema };

