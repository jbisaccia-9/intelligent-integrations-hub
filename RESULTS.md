# Results

Generated 2026-12-21 by `scripts/make_results.sh` — every block below is captured command output, not prose.

## Build (the gate)

`npm run build` — exit 0

```
.output/server/_libs/three.mjs                          1,066.72 kB
✓ built in 1.77s

[nitro]  WARN  [cloudflare] Wrangler config main is overridden and will be ignored.

ℹ Generated .output/server/wrangler.json
ℹ Generated .wrangler/deploy/config.json
ℹ Generated .output/public/_headers
ℹ Generated .output/nitro.json

[nitro] ✔ You can preview this build using npx vite preview
[nitro] ✔ You can deploy this build using npx nitro deploy --prebuilt
```

## Tests

`npm test` — exit 0

```
 RUN  v4.1.12 .


 Test Files  2 passed (2)
      Tests  19 passed (19)
   Start at  21:43:23
   Duration  418ms (transform 136ms, setup 0ms, import 262ms, tests 120ms, environment 0ms)

```

## Lint (reported, not gated)

`npm run lint` — exit 0

```

✖ 6 problems (0 errors, 6 warnings)

```

## Link gate

`bash scripts/check_links.sh` — exit 0

```
  PASS  200 https://github.com/jbisaccia-9/kappa-gate
  PASS  200 https://github.com/jbisaccia-9/lens-gate
  PASS  200 https://github.com/jbisaccia-9/mcp-gate
  PASS  200 https://github.com/jbisaccia-9/perm-gate
  PASS  200 https://github.com/jbisaccia-9/phi-gate
  PASS  200 https://github.com/jbisaccia-9/rag-gate
  PASS  200 https://github.com/jbisaccia-9/roi-gate
  PASS  200 https://github.com/jbisaccia-9/target-gate
  PASS  200 https://github.com/jbisaccia-9/trade-gate
  PASS  200 https://github.com/jbisaccia-9/verify-gate
  PASS  200 https://github.com/jbisaccia-9/watch-gate
LINK GATE: PASSED - every linked repo resolves.
```

