#!/bin/bash
# Vercel "Ignored Build Step" (vercel.json → ignoreCommand). Exit 0 = build CANCELED, exit 1 = build continues.
# Unfinished Rare Market code carries the file RARE_MARKET_BRANCH. If that file is in a production build (for example
# rare-market merged into main by mistake), the production deployment is canceled and the live game stays as it is.
echo "vercel-guard: VERCEL_ENV=${VERCEL_ENV:-?} ref=${VERCEL_GIT_COMMIT_REF:-?}"
if [ -f RARE_MARKET_BRANCH ]; then
  if [ "$VERCEL_ENV" = "production" ] || [ "$VERCEL_GIT_COMMIT_REF" = "main" ] || [ -z "$VERCEL_ENV" ]; then
    echo "🛑 Rare Market -keskeneräinen koodi: tuotantojulkaisu estetty"; exit 0
  fi
  echo "✅ esikatselu (preview) rare-market-haarasta"; exit 1
fi
exit 1
