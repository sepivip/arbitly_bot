# Build Error Fix: ES Module Compatibility

## Problem Identified

The Netlify build was failing because the config file loader used `__dirname`, which is **not available in ES modules**. Netlify functions use `.mts` files (ES modules), so `__dirname` causes a runtime error.

## Fix Applied

Updated `src/config/meanReversion.ts` to:
1. Use `import.meta.url` for ES module environments
2. Fall back to `__dirname` for CommonJS environments
3. Fall back to `process.cwd()` as a last resort

## Changes Made

```typescript
// Before (broken in ES modules):
join(__dirname, "../../config/meanReversion.config.json")

// After (works in both):
function getDirname(): string {
  if (typeof __dirname !== 'undefined') {
    return __dirname;  // CommonJS
  }
  if (typeof import.meta !== 'undefined' && import.meta.url) {
    return dirname(fileURLToPath(import.meta.url));  // ES modules
  }
  return process.cwd();  // Fallback
}
```

## Status

✅ **Fixed and pushed to GitHub**

The build should now succeed. Netlify will:
1. Install dependencies
2. Bundle functions (esbuild handles TypeScript)
3. Deploy static files from `public/`

## Next Steps

1. **Monitor the build** in Netlify dashboard
2. **Check function logs** if runtime errors occur
3. **Verify config file** is accessible at runtime

## Other Potential Issues

If build still fails, check:
- Missing dependencies in `package.json`
- TypeScript compilation errors
- Function bundling errors (check Netlify logs)
- Environment variables not set (build should work, runtime may fail)

