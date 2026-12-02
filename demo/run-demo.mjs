#!/usr/bin/env node
/**
 * PoorBoyAI × CoinMarketCap demo.
 *
 * Live mode uses CMC_API_KEY from the environment and records redacted
 * request/response evidence. With no key (or with --offline), the same code
 * runs against saved SAMPLE responses. Offline output is labelled as a
 * shape-check everywhere and is never presented as live market data.
 */

import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { CMC_ENDPOINTS, createCmcClient, redactCmcSecret } from '../src/cmc.js';
import { createTools } from '../src/tools.js';

const demoDir = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(demoDir, '..');
const evidenceDir = path.join(rootDir, 'evidence');
const samplesDir = path.join(demoDir, 'samples');

const args = new Set(process.argv.slice(2));
const forceOffline = args.has('--offline');
const forceLive = args.has('--live');
const hasLiveKey = typeof process.env.CMC_API_KEY === 'string' && process.env.CMC_API_KEY.trim() !== '';
const offline = forceOffline || !hasLiveKey;

if (forceLive && !hasLiveKey) {
  throw new Error('CMC_API_KEY_MISSING: --live requires CMC_API_KEY in the environment.');
}

const BASKET = ['BTC', 'ETH', 'AERO'];

async function loadSample(fileName) {
  return JSON.parse(await readFile(path.join(samplesDir, fileName), 'utf8'));
}

async function createSampleFetch() {
  const samples = new Map([
    ['/v2/cryptocurrency/quotes/latest', await loadSample('quotes-latest.json')],
    ['/v1/cryptocurrency/info', await loadSample('info.json')],
    ['/v1/cryptocurrency/listings/latest', await loadSample('listings-latest.json')],
  ]);

  return async (url) => {
    const { pathname } = new URL(String(url));
    const body = samples.get(pathname);
    if (!body) throw new Error(`No saved SAMPLE response exists for ${pathname}.`);
    return {
      ok: true,
      status: 200,
      json: async () => structuredClone(body),
    };
  };
}

function createRecordingFetch(baseFetch, calls) {
  return async (url, init = {}) => {
    const request = {
      method: init.method ?? 'GET',
      url: String(url),
      headers: {
        Accept: 'application/json',
        'X-CMC_PRO_API_KEY': '[REDACTED]',
      },
    };

    const response = await baseFetch(url, init);
    let body;
    if (response && typeof response.clone === 'function') {
      body = await response.clone().json();
    } else if (response && typeof response.json === 'function') {
      body = await response.json();
    } else {
      throw new Error('The demo fetch implementation returned a response without a JSON body.');
    }

    calls.push({
      request,
      response: {
        status: response?.status ?? 200,
        body: structuredClone(body),
      },
    });

    if (typeof Response !== 'undefined' && response instanceof Response) return response;
    return {
      ok: response?.ok ?? true,
      status: response?.status ?? 200,
      json: async () => structuredClone(body),
    };
  };
}

function transcriptFor(evidence) {
  const lines = [
    '# PoorBoyAI × CoinMarketCap demo transcript',
    '',
    evidence.live
      ? '**Mode: LIVE CMC API.** Responses below came from CoinMarketCap during this run.'
      : '**Mode: OFFLINE SHAPE-CHECK — SAMPLE RESPONSES ONLY. This is not live CoinMarketCap data.**',
    '',
    `Generated: ${evidence.generated_at}`,
    `Basket: ${evidence.basket.join(', ')}`,
    '',
    '## Endpoints used',
    '',
    ...evidence.endpoints_used.map((endpoint) => `- \`${endpoint}\``),
    '',
    '## API calls',
    '',
  ];

  evidence.calls.forEach((call, index) => {
    lines.push(
      `${index + 1}. \`${call.request.method} ${call.request.url}\` → HTTP ${call.response.status}`,
    );
  });

  lines.push(
    '',
    '## token_price outputs',
    '',
    '```json',
    JSON.stringify(evidence.tool_outputs.token_price, null, 2),
    '```',
    '',
    '## token_info outputs',
    '',
    '```json',
    JSON.stringify(evidence.tool_outputs.token_info, null, 2),
    '```',
    '',
    'Credential handling: the API key is read from the environment in live mode and never written. Evidence request headers are redacted.',
    '',
  );

  return lines.join('\n');
}

const calls = [];
let client;

if (offline) {
  const sampleFetch = await createSampleFetch();
  client = createCmcClient({
    // The injected fetch never leaves the process. This placeholder only
    // satisfies the client's fail-closed configuration check in sample mode.
    apiKey: 'OFFLINE_SAMPLE_PLACEHOLDER_NOT_A_REAL_KEY',
    fetchImpl: createRecordingFetch(sampleFetch, calls),
  });
} else {
  client = createCmcClient({
    fetchImpl: createRecordingFetch(globalThis.fetch, calls),
  });
}

const tools = createTools(client);
const tokenPriceOutputs = [];
const tokenInfoOutputs = [];

for (const symbol of BASKET) {
  tokenPriceOutputs.push(await tools.token_price(symbol));
  tokenInfoOutputs.push(await tools.token_info(symbol));
}

// Exercise the third named market endpoint as part of the submission evidence.
await client.listingsLatest({ start: 1, limit: 3, convert: 'USD' });

const evidence = redactCmcSecret({
  title: 'PoorBoyAI CoinMarketCap agent-tools demo evidence',
  mode: offline ? 'OFFLINE_SHAPE_CHECK_SAMPLE_NOT_LIVE' : 'LIVE_CMC_API',
  live: !offline,
  generated_at: new Date().toISOString(),
  basket: BASKET,
  endpoints_used: [
    CMC_ENDPOINTS.quotesLatest,
    CMC_ENDPOINTS.listingsLatest,
    CMC_ENDPOINTS.info,
  ],
  credential_handling:
    'CMC_API_KEY is supplied through the environment for live calls. It is not stored in this repository or evidence; request headers are recorded only as [REDACTED].',
  calls,
  tool_outputs: {
    token_price: tokenPriceOutputs,
    token_info: tokenInfoOutputs,
  },
  warnings: offline
    ? ['SAMPLE ONLY: this run used saved responses under demo/samples/ to verify shapes. It did not call CoinMarketCap.']
    : [],
}, process.env.CMC_API_KEY);

await mkdir(evidenceDir, { recursive: true });
const evidencePath = path.join(evidenceDir, 'demo-evidence.json');
const transcriptPath = path.join(evidenceDir, 'demo-transcript.md');
await writeFile(evidencePath, `${JSON.stringify(evidence, null, 2)}\n`, 'utf8');
await writeFile(transcriptPath, transcriptFor(evidence), 'utf8');

console.log(JSON.stringify({
  ok: true,
  mode: evidence.mode,
  live: evidence.live,
  basket: BASKET,
  calls: calls.length,
  evidence: path.relative(rootDir, evidencePath),
  transcript: path.relative(rootDir, transcriptPath),
}, null, 2));
