# DoraHacks BUIDL submission — ready-to-paste text
# (Prep copy for the "Build with CMC: API Hackathon" Round 2 form. Do not
# submit until the X post URL placeholder below is filled — the form
# requires it, and the public post is tap-gated.)

## Project name

PoorBoyAI Agent Token Tools — CoinMarketCap Integration

## One-line summary

PoorBoyAI's agent tools (token_price and token_info) now run on the
CoinMarketCap API: an agent asks for a symbol and gets back live price,
24-hour change, market cap, and project metadata, with recorded API-call
evidence for every answer.

## Track

AI Agents and Automation

## Description

PoorBoyAI (PB) is an existing AI agent and community product. The new work
in this submission is the CoinMarketCap API integration built for this
hackathon. It gives PB-shaped agent tools a CoinMarketCap-backed source for
token prices and metadata, written as original code in this repository — no
third-party SDK; the client runs on Node.js built-in fetch.

The agent-facing tools are:

- `token_price(symbol)` → `{ symbol, price_usd, change_24h_pct,
  market_cap_usd, asOf }`
- `token_info(symbol)` → the price fields plus CoinMarketCap metadata
  (name, slug, category, description, tags, platform, links)

### CoinMarketCap endpoints used

- `GET /v2/cryptocurrency/quotes/latest` — backs `token_price` and the
  quote half of `token_info`
- `GET /v1/cryptocurrency/listings/latest` — market-listing context
  exercised by the demo
- `GET /v1/cryptocurrency/info` — the metadata half of `token_info`
- `GET /v4/dex/spot-pairs/latest` and `GET /v4/dex/pairs/quotes/latest` —
  documented DEX wrappers in `src/cmc.js`, covered by the no-network test
  harness and labelled as wrappers; the live demo evidence focuses on the
  three standard endpoints above

### Evidence of real API calls

The demo (`node demo/run-demo.mjs --live`) calls CoinMarketCap for BTC,
ETH, and AERO and records every request and response in
`evidence/demo-evidence.json` with a readable transcript in
`evidence/demo-transcript.md` — 10 real calls, all HTTP 200, in the run
recorded for this submission. Request headers are recorded only as
`[REDACTED]`; the API key is supplied through the environment at run time
and never stored in the repository. A short screen recording of the live
run is in the repository at `demo/demo-recording.mp4`. The no-network
harness (`npm test`, 9 checks) proves the tool shapes, the documented DEX
paths, fail-closed behaviour when the key is missing, and that no price is
ever fabricated.

### What the API made possible

- One authenticated API gave the agent tools quotes, ranked listings, and
  project metadata in a consistent response envelope.
- PB's existing compact tool shape could be backed by CoinMarketCap without
  redesigning the agent interface: a caller asks for a symbol and receives
  price, 24-hour change, market cap, an as-of timestamp, and metadata.
- The documented v4 DEX endpoints provide a clear on-chain pair leg beside
  the standard cryptocurrency endpoints, rather than requiring a separate
  DEX-specific client shape.

### Where it got in the way

- Symbols are not unique. This demo intentionally keeps the PB-style symbol
  interface, so the normalizer has to choose carefully when CMC returns
  multiple matches (it selects the matching record with the largest
  reported USD market cap). A production rollout should prefer stable
  CoinMarketCap IDs after an explicit mapping step.
- CoinMarketCap's endpoint families span multiple versions, and quote
  containers differ across those families. Pinning the exact endpoints
  above and testing the parser against the expected response shape are
  essential.
- Long-tail bonding-curve tokens are the hard edge. Our own LaunchPad
  token, $PBLP, is not in CoinMarketCap yet, so no CMC endpoint can return
  a quote for it today. That is the listing gap this project also works
  on: the agent can serve the broad market through CMC, but a newly
  launched curve token still needs its listing and index coverage before
  it can appear beside BTC, ETH, and AERO.

## Links

- Public GitHub repository: https://github.com/PoorBoyAi/cmc-api-hackathon-2026
- Demo video: [DEMO VIDEO LINK — the recording is demo/demo-recording.mp4 in
  the repository; paste the final hosted/repo link here before submitting]
- X post: [X POST URL — paste after the announcement post is published;
  draft text is in X-POST-DRAFT.md]
