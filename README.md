# PoorBoyAI Agent Token Tools — CoinMarketCap Integration

PoorBoyAI (PB) is an existing AI agent and community product. The new work in
this repository is the **CoinMarketCap API integration built for the December
2026 CoinMarketCap API Hackathon**, in the **AI Agents and Automation** track.
It gives PB-shaped agent tools a CoinMarketCap-backed source for token prices
and metadata.

No third-party SDK is used. The client is original code in this repository and
runs on Node.js 20+ built-in `fetch`.

## What is included

- `src/cmc.js` — a small CoinMarketCap client with fail-closed configuration,
  CMC error handling, documented DEX wrappers, and evidence-safe request
  records.
- `src/tools.js` — the agent-facing `token_price` and `token_info` tools.
- `demo/run-demo.mjs` — a runnable demo for BTC, ETH, and AERO (a
  Base-ecosystem token carried by CoinMarketCap).
- `demo/samples/` — clearly labelled SAMPLE responses used only for offline
  shape checks. They are not live market data.
- `evidence/` — generated request/response evidence and a readable
  transcript. Live evidence is produced only by a live run.
- `test/harness.mjs` — a no-network test harness using mocked CMC responses.

## CoinMarketCap endpoints named in this integration

| Endpoint | Where it is used |
| --- | --- |
| `GET /v2/cryptocurrency/quotes/latest` | `token_price`, and the quote half of `token_info` |
| `GET /v1/cryptocurrency/listings/latest` | Market-listing context exercised by the demo |
| `GET /v1/cryptocurrency/info` | The metadata half of `token_info` |
| `GET /v4/dex/spot-pairs/latest` | Documented DEX spot-pair discovery wrapper in `src/cmc.js` |
| `GET /v4/dex/pairs/quotes/latest` | Documented DEX pair-quote wrapper in `src/cmc.js` |

The DEX endpoint paths and pair-quote parameters were checked against
CoinMarketCap's public API documentation during the build (documentation
index: https://coinmarketcap.com/api/documentation/pro-api-reference/keyless-public-api).
The standard demo evidence focuses on the first three endpoints; the DEX
methods are included as tested wrappers for the on-chain pair leg.

## Architecture

```text
Agent / PB tool caller
        |
        v
src/tools.js
  token_price(symbol) -> { symbol, price_usd, change_24h_pct,
                           market_cap_usd, asOf }
  token_info(symbol)  -> price fields + CMC metadata
        |
        v
src/cmc.js
  CMC_API_KEY -> X-CMC_PRO_API_KEY header
  quotes + listings + info + documented DEX endpoints
        |
        v
CoinMarketCap API
```

The tools normalize the v1/v2 response family used by the endpoints above.
When CMC returns more than one asset for a symbol, the tool selects the
matching record with the largest reported USD market cap. A missing usable
USD price is an error, never a guessed value.

## Run it

### 1. Run the no-network harness

```bash
npm test
```

The harness injects mocked CoinMarketCap responses, checks the tool output
shapes, verifies the documented DEX paths, and proves that a missing key
fails before any network call.

### 2. Run the offline shape-check demo

```bash
npm run demo:offline
```

This uses the saved SAMPLE responses in `demo/samples/` and writes:

- `evidence/demo-evidence.json`
- `evidence/demo-transcript.md`

Both outputs label the run as an offline sample shape-check.

### 3. Run the live demo

Create a CoinMarketCap API key outside this repository, then supply it only
through the environment:

```bash
export CMC_API_KEY="..."
npm run demo
```

The live run calls CoinMarketCap for BTC, ETH, and AERO, exercises the
listings endpoint, and overwrites the evidence files with the real requests
and responses from that run. Request headers are recorded only as
`[REDACTED]`.

Never commit a real key. Never put the key in a command argument, source file,
sample, screenshot, or evidence file. `.env` files are ignored by Git; the
client itself reads `CMC_API_KEY` from the process environment.

## Security and failure behavior

- The key is sent only in the `X-CMC_PRO_API_KEY` header.
- No key is placed in a URL or query string.
- `CMC_API_KEY_MISSING` is raised before a live request if the key is absent.
- CMC HTTP and envelope errors are surfaced with the endpoint name, without
  including the key.
- An absent or malformed price raises `CMC_PRICE_UNAVAILABLE`; the tools do
  not fall back to invented, stale, or sample prices in live mode.

## What the API made possible / where it got in the way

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
  multiple matches. A production rollout should prefer stable CoinMarketCap
  IDs after an explicit mapping step.
- CoinMarketCap's endpoint families span multiple versions, and quote
  containers differ across those families. Pinning the exact endpoints above
  and testing the parser against the expected response shape are essential.
- Long-tail bonding-curve tokens are the hard edge. Our own LaunchPad token,
  $PBLP, is not in CoinMarketCap yet, so no CMC endpoint can return a quote
  for it today. That is the listing gap this project also works on: the agent
  can serve the broad market through CMC, but a newly launched curve token
  still needs its listing and index coverage before it can appear beside BTC,
  ETH, and AERO.

## Repository state for review

This package is prepared locally for hackathon submission review. Offline
sample evidence can be regenerated at any time. The final submission evidence
should be the output of the live demo run, with the key supplied only through
the environment at run time.
