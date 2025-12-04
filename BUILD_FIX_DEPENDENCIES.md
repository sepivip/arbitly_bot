# Build Fix: Dependency Installation Error

## Problem

The Netlify build was failing with:
```
Failed during stage 'Install dependencies': dependency_installation script returned non-zero exit code: 1
```

## Root Cause

The `package-lock.json` file was in `.gitignore`, so it wasn't committed to the repository. Netlify needs a lock file (`package-lock.json` or `yarn.lock`) to reliably install dependencies with the correct versions.

## Fix Applied

1. ✅ Removed `package-lock.json` from `.gitignore`
2. ✅ Committed `package-lock.json` to the repository
3. ✅ Pushed changes to GitHub

## Status

✅ **Fixed and pushed to GitHub**

Netlify should now be able to:
1. Install dependencies using `package-lock.json`
2. Bundle functions with esbuild
3. Deploy static files from `public/`

## Next Steps

1. **Monitor the new build** in Netlify dashboard
2. **Check build logs** if it still fails
3. **Verify functions deploy** correctly

## Why This Matters

Lock files ensure:
- Consistent dependency versions across environments
- Faster installs (no version resolution needed)
- Reproducible builds
- Better error messages if a dependency is missing

