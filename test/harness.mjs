#!/usr/bin/env node
/**
 * No-network harness for the PoorBoyAI CoinMarketCap integration.
 *
 * Every CoinMarketCap response below is injected through a mock fetch. The
 * dummy key is a test string, not a credential, and is never printed.
 */

import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  CMC_ENDPOINTS,
  createCmcClient,
  redactCmcSecret,
} from '../src/cmc.js';
import { createTools, token_price } from '../src/tools.js';

const testDir = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(testDir, '..');
const samplesDir = path.join(rootDir, 'demo', 'samples');
const DUMMY_KEY = 'test-only-dummy-key-not-a-credential';

async function loadSample(fileName) {
  return JSON.parse(await readFile(path.join(samplesDir, fileName), 'utf8'));
}

function jsonResponse(body, status = 200) {
  return {
    ok: status >= 200 && status < 300,
    status,
    json: async () => structuredClone(body),
  };
}

function createMockFetch(samples, calls) {
  return async (url, init = {}) => {
    const parsed = new URL(String(url));
    calls.push({ url: parsed, headers: init.headers ?? {} });

    if (parsed.pathname === '/v2/cryptocurrency/quotes/latest') return jsonResponse(samples.quotes);
    if (parsed.pathname === '/v1/cryptocurrency/info') return jsonResponse(samples.info);
    if (parsed.pathname === '/v1/cryptocurrency/listings/latest') return jsonResponse(samples.listings);
    if (parsed.pathname === '/v4/dex/spot-pairs/latest') {
      return jsonResponse({ status: { error_code: 0, error_message: null }, data: [] });
    }
    if (parsed.pathname === '/v4/dex/pairs/quotes/latest') {
      return jsonResponse({ status: { error_code: 0, error_message: null }, data: [] });
    }
    throw new Error(`Unexpected mock path: ${parsed.pathname}`);
  };
}

const samples = {
  quotes: await loadSample('quotes-latest.json'),
  info: await loadSample('info.json'),
  listings: await loadSample('listings-latest.json'),
};

const calls = [];
const client = createCmcClient({
  apiKey: DUMMY_KEY,
  fetchImpl: createMockFetch(samples, calls),
});
const tools = createTools(client);

const btcPrice = await tools.token_price('btc');
assert.deepEqual(btcPrice, {
  symbol: 'BTC',
  price_usd: 97000,
  change_24h_pct: 1.25,
  market_cap_usd: 1920000000000,
  asOf: '2026-12-02T00:00:00.000Z',
});
console.log('PASS token_price returns the PB-shaped BTC price object');

const aeroInfo = await tools.token_info('AERO');
assert.equal(aeroInfo.symbol, 'AERO');
assert.equal(aeroInfo.price_usd, 0.4);
assert.equal(aeroInfo.change_24h_pct, 4.04);
assert.equal(aeroInfo.market_cap_usd, 360000000);
assert.equal(aeroInfo.asOf, '2026-12-02T00:00:00.000Z');
assert.equal(aeroInfo.name, 'Aerodrome Finance');
assert.equal(aeroInfo.slug, 'aerodrome-finance');
assert.deepEqual(aeroInfo.tags, ['Base Ecosystem']);
assert.equal(aeroInfo.platform.name, 'Base');
assert.deepEqual(aeroInfo.links.website, ['https://aerodrome.finance/']);
console.log('PASS token_info combines AERO metadata with its quote fields');

const listings = await client.listingsLatest({ start: 1, limit: 3, convert: 'USD' });
assert.equal(listings.endpoint, CMC_ENDPOINTS.listingsLatest);
assert.equal(listings.status, 200);
assert.equal(listings.body.data.length, 3);
assert.equal(listings.request.headers['X-CMC_PRO_API_KEY'], '[REDACTED]');
console.log('PASS listings wrapper names the endpoint and redacts evidence headers');

await client.dexSpotPairsLatest({ network_slug: 'base' });
await client.dexPairQuotesLatest({ contract_address: 'SAMPLE_PAIR_ADDRESS', network_slug: 'base' });
const dexPaths = calls.slice(-2).map((call) => call.url.pathname);
assert.deepEqual(dexPaths, ['/v4/dex/spot-pairs/latest', '/v4/dex/pairs/quotes/latest']);
console.log('PASS DEX wrappers use the documented v4 DEX endpoint paths');

assert.ok(calls.length >= 6);
assert.ok(calls.every((call) => call.headers['X-CMC_PRO_API_KEY'] === DUMMY_KEY));
assert.ok(calls.some((call) => call.url.pathname === '/v2/cryptocurrency/quotes/latest'));
assert.ok(calls.some((call) => call.url.pathname === '/v1/cryptocurrency/info'));
console.log('PASS mock transport received the key only in the CMC header');

let fetchCalledWithoutKey = false;
const noKeyClient = createCmcClient({
  apiKey: '',
  fetchImpl: async () => {
    fetchCalledWithoutKey = true;
    throw new Error('fetch must not be called without a key');
  },
});
await assert.rejects(
  () => noKeyClient.quotesLatest({ symbol: 'BTC', convert: 'USD' }),
  (error) => error?.code === 'CMC_API_KEY_MISSING' && error.message.includes('CMC_API_KEY_MISSING'),
);
assert.equal(fetchCalledWithoutKey, false);
console.log('PASS missing CMC_API_KEY fails closed before any network call');

const emptyPriceClient = createCmcClient({
  apiKey: DUMMY_KEY,
  fetchImpl: async () => jsonResponse({
    status: { error_code: 0, error_message: null, timestamp: '2026-12-02T00:00:00.000Z' },
    data: {},
  }),
});
await assert.rejects(
  () => token_price(emptyPriceClient, 'BTC'),
  (error) => error?.code === 'CMC_PRICE_UNAVAILABLE',
);
console.log('PASS an empty quote fails closed instead of fabricating a price');

const apiErrorClient = createCmcClient({
  apiKey: DUMMY_KEY,
  fetchImpl: async () => jsonResponse({
    status: { error_code: 401, error_message: 'Invalid API key.' },
    data: null,
  }, 401),
});
await assert.rejects(
  () => apiErrorClient.listingsLatest(),
  (error) => error?.code === 'CMC_API_ERROR_401' && !error.message.includes(DUMMY_KEY),
);
console.log('PASS CMC API errors surface without leaking the key');

assert.equal(
  redactCmcSecret({ header: DUMMY_KEY, nested: [`prefix-${DUMMY_KEY}`] }, DUMMY_KEY).nested[0],
  'prefix-[REDACTED]',
);
console.log('PASS evidence redaction removes exact key values');

console.log('\nAll CoinMarketCap integration harness checks passed.');
