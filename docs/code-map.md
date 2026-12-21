# Code map

No code yet. Planned layout, from `CLAUDE.md` and the plan:

| Path | What |
|---|---|
| `public/` | The static PWA (stylist app, public pages, client page); one file per page in `public/js/pages/` |
| `public/prototype/` | The clickable prototype (§17) |
| `worker/src/` | The Cloudflare Worker; database changes in `worker/src/migrations/` |
| `tools/` | Scripts Claude runs (service-worker build, side-by-side check) |
| `tests/` | `node --test` and Playwright tests |
