# Daymark

Daymark is a local-first browser memory MVP. The first implementation is a Chromium extension UI plus a local sidecar service that stores page memory, supports natural-language recall, groups pages into trails, and exposes forget controls.

## Install

```bash
pnpm install
```

## Run The Sidecar

```bash
pnpm --filter @daymark/sidecar dev
```

By default the sidecar listens on `127.0.0.1:17632` and stores data in `daymark.sqlite3`. Override with:

```bash
DAYMARK_HOST=127.0.0.1 DAYMARK_PORT=17632 DAYMARK_DATABASE_PATH=daymark.sqlite3 pnpm --filter @daymark/sidecar dev
```

## Run The Popup UI

```bash
pnpm --filter @daymark/extension dev -- --host 127.0.0.1 --port 5173
```

For local browser development, build the extension with:

```bash
pnpm --filter @daymark/extension build
```

Then load `apps/extension/dist` as an unpacked Chromium extension.

## Local Memory

Daymark stores page title, URL, readable text, visit timestamps, memory state, page signals, embeddings, trails, and archived tab state in the local SQLite database. Sensitive pages such as banking, healthcare portals, authentication paths, and password managers default to private memory and are not embedded.

## Forget Controls

The sidecar exposes:

- `DELETE /memory/pages/:pageId` to forget one page.
- `DELETE /memory/recent` with `{ "since": "ISO timestamp" }` to forget a recent window such as the last 15 minutes.
- `DELETE /trails/:trailId` to forget a trail record.

Forgotten pages have text cleared, embeddings removed, and memory state set to `forgotten`, so they do not appear in recall results.

## Verification

```bash
pnpm verify
```

This runs lint, typecheck, unit tests, builds, and Playwright e2e coverage for the recall flow.
