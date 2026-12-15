# WE ARE ELSE. — Phase 1 prototype

Local interface prototype. It is not signed in, not deployed, and not connected to a database.

The wordmark at `brand/wordmark.svg` is a copy of `logo and designs/SVG/Artboard 1.svg`. It is the official outlined mark. UI text uses Segoe UI (or Helvetica Neue). That face is not a brand font. No font file was supplied with the identity.

## Run

From this folder:

```powershell
powershell -ExecutionPolicy Bypass -File .\serve.ps1
```

Then open [http://127.0.0.1:4173/](http://127.0.0.1:4173/).

The server binds to `127.0.0.1` only and serves these files. Stop it with Ctrl+C.

Node is not required. Nothing is installed from a package registry.

## Review map

- `#/door` — private entry. Step inside discards the form.
- `#/now` — dashboard for the fictional founder Rio Vale.
- `#/now/clear` — empty personal queue.
- `#/lens/ellis/now` — a desk with nothing waiting except news.
- `#/work` — jobs. `#/work/paused` is an empty filter.
- `#/people` — four fictional founders. `#/person/nia` is one contribution record.
- `#/money` — movements. Totals are sums of the visible rows.
- `#/money/entry/e5/preview` — reversal preview. Nothing is posted.
- `#/decisions/preview/v1` — vote preview. Nothing is recorded.

The sidebar labels Now, Work, People, Money, and Decisions follow a layout reference. They are still a hypothesis, not a locked information architecture. Older hashes (`#/today`, `#/jobs`, `#/books`, `#/votes`) open the same screens.

Sample people, clients, and amounts live in `src/data.js`. Currency on screen is "SM" (sample marks), because the company currency is not decided.
