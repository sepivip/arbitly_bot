# Dependency Conflicts Analysis

## Peer Dependency Requirements

### drizzle-orm@0.44.7 Requirements
- Requires: `@neondatabase/serverless >= 0.10.0`
- Current: `@neondatabase/serverless@1.0.2` ✅ **SATISFIED**

### @neondatabase/serverless
- No peer dependencies specified ✅

## Security Vulnerabilities (Not Conflicts)

### 1. bigint-buffer (High Severity)
- **Affected packages**: `@solana/web3.js`, `@solana/spl-token`
- **Issue**: Buffer overflow vulnerability
- **Impact**: Security risk, but doesn't block installation
- **Fix**: Would require downgrading Solana packages (breaking change)

### 2. esbuild (Moderate Severity)
- **Affected packages**: `drizzle-kit` (via @esbuild-kit/esm-loader)
- **Issue**: Development server vulnerability
- **Impact**: Only affects development, not production
- **Fix**: Would require downgrading drizzle-kit (breaking change)

## Current Package Versions

```json
{
  "@neondatabase/serverless": "^1.0.2",  // ✅ Satisfies drizzle-orm requirement
  "drizzle-orm": "^0.44.7",
  "drizzle-kit": "^0.31.7"  // Dev dependency only
}
```

## Why Build Might Be Failing on Netlify

Since dependencies install successfully locally, the issue is likely:

1. **Node Version Mismatch**
   - Local: Node v23.3.0
   - Netlify: Node v18 (configured in `.nvmrc` and `netlify.toml`)
   - Some packages might behave differently on Node 18

2. **npm Version Differences**
   - Different npm versions between local and Netlify
   - Different handling of peer dependencies

3. **Network/Registry Issues**
   - Netlify might have different network access
   - Package registry timeouts

4. **Build Environment Differences**
   - Netlify uses a clean environment
   - No cached node_modules
   - Different file system permissions

## Solutions Applied

1. ✅ Added `--legacy-peer-deps` flag to ignore peer dependency warnings
2. ✅ Committed `package-lock.json` for consistent installs
3. ✅ Removed duplicate `drizzle-kit` from dependencies
4. ✅ Set Node version to 18 in `.nvmrc` and `netlify.toml`

## Next Steps

If build still fails, check Netlify logs for:
- Specific npm error messages
- Package resolution errors
- Network timeout errors
- Node version compatibility warnings

The `--legacy-peer-deps` flag should handle any peer dependency conflicts, but the actual error in Netlify logs will reveal the root cause.

