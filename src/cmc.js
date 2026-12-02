/**
 * CoinMarketCap API client for PoorBoyAI's agent token tools.
 *
 * This integration was written in-house for the December 2026 CoinMarketCap
 * API Hackathon. It uses only Node.js 20+ built-ins. The API key is read from
 * CMC_API_KEY and is sent only in the X-CMC_PRO_API_KEY request header.
 */

export const CMC_API_BASE_URL = 'https://pro-api.coinmarketcap.com';

export const CMC_ENDPOINTS = Object.freeze({
  quotesLatest: 'GET /v2/cryptocurrency/quotes/latest',
  listingsLatest: 'GET /v1/cryptocurrency/listings/latest',
  info: 'GET /v1/cryptocurrency/info',
  dexSpotPairsLatest: 'GET /v4/dex/spot-pairs/latest',
  dexPairQuotesLatest: 'GET /v4/dex/pairs/quotes/latest',
});

const ENDPOINT_PATHS = Object.freeze({
  quotesLatest: '/v2/cryptocurrency/quotes/latest',
  listingsLatest: '/v1/cryptocurrency/listings/latest',
  info: '/v1/cryptocurrency/info',
  dexSpotPairsLatest: '/v4/dex/spot-pairs/latest',
  dexPairQuotesLatest: '/v4/dex/pairs/quotes/latest',
});

export class CmcError extends Error {
  constructor(message, { code = 'CMC_ERROR', endpoint = null, status = null, cause } = {}) {
    super(message, cause === undefined ? undefined : { cause });
    this.name = 'CmcError';
    this.code = code;
    this.endpoint = endpoint;
    this.status = status;
  }
}

export class CmcConfigurationError extends CmcError {
  constructor(message, options = {}) {
    super(message, { ...options, code: options.code ?? 'CMC_CONFIGURATION_ERROR' });
    this.name = 'CmcConfigurationError';
  }
}

export class CmcApiError extends CmcError {
  constructor(message, options = {}) {
    super(message, { ...options, code: options.code ?? 'CMC_API_ERROR' });
    this.name = 'CmcApiError';
  }
}

function hasValue(value) {
  return value !== undefined && value !== null && String(value).trim() !== '';
}

function requireOneOf(params, keys, endpointLabel) {
  if (!keys.some((key) => hasValue(params?.[key]))) {
    throw new CmcConfigurationError(
      `${endpointLabel} requires one of these parameters: ${keys.join(', ')}.`,
      { code: 'CMC_PARAMETER_MISSING', endpoint: endpointLabel },
    );
  }
}

function cleanParams(params = {}) {
  const output = {};
  for (const [key, value] of Object.entries(params)) {
    if (value === undefined || value === null || value === '') continue;
    output[key] = Array.isArray(value) ? value.join(',') : String(value);
  }
  return output;
}

export function buildCmcUrl({ baseUrl = CMC_API_BASE_URL, path, params = {} }) {
  const url = new URL(path, `${String(baseUrl).replace(/\/$/, '')}/`);
  for (const [key, value] of Object.entries(cleanParams(params))) {
    url.searchParams.set(key, value);
  }
  return url;
}

/**
 * Replace an exact key value and any credential-shaped fields before data is
 * written to evidence. Request records created by this client already use a
 * redacted header placeholder; this helper protects caller-supplied records.
 */
export function redactCmcSecret(value, secret) {
  if (Array.isArray(value)) return value.map((item) => redactCmcSecret(item, secret));
  if (value && typeof value === 'object') {
    const output = {};
    for (const [key, item] of Object.entries(value)) {
      output[key] = /api[-_]?key|authorization/i.test(key)
        ? '[REDACTED]'
        : redactCmcSecret(item, secret);
    }
    return output;
  }
  if (typeof value === 'string' && secret) return value.split(secret).join('[REDACTED]');
  return value;
}

async function readJsonBody(response) {
  if (response && typeof response.json === 'function') return response.json();
  if (response && typeof response.text === 'function') return JSON.parse(await response.text());
  throw new TypeError('The fetch implementation returned a response without a JSON body reader.');
}

export function createCmcClient(options = {}) {
  const apiKey = options.apiKey ?? process.env.CMC_API_KEY;
  const fetchImpl = options.fetchImpl ?? globalThis.fetch;
  const baseUrl = String(options.baseUrl ?? CMC_API_BASE_URL).replace(/\/$/, '');

  function requireApiKey(endpointLabel) {
    if (typeof apiKey !== 'string' || apiKey.trim() === '') {
      throw new CmcConfigurationError(
        'CMC_API_KEY_MISSING: set CMC_API_KEY in the environment before making a live CoinMarketCap request.',
        { code: 'CMC_API_KEY_MISSING', endpoint: endpointLabel },
      );
    }
  }

  async function request(endpointKey, params = {}) {
    const endpointLabel = CMC_ENDPOINTS[endpointKey];
    const path = ENDPOINT_PATHS[endpointKey];
    requireApiKey(endpointLabel);

    if (typeof fetchImpl !== 'function') {
      throw new CmcConfigurationError(
        'FETCH_UNAVAILABLE: this client requires Node.js 20+ global fetch or an injected fetch implementation.',
        { code: 'FETCH_UNAVAILABLE', endpoint: endpointLabel },
      );
    }

    const url = buildCmcUrl({ baseUrl, path, params });
    const requestRecord = {
      method: 'GET',
      endpoint: endpointLabel,
      url: url.toString(),
      headers: {
        Accept: 'application/json',
        'X-CMC_PRO_API_KEY': '[REDACTED]',
      },
    };

    let response;
    try {
      response = await fetchImpl(url, {
        method: 'GET',
        headers: {
          Accept: 'application/json',
          'X-CMC_PRO_API_KEY': apiKey,
        },
      });
    } catch (error) {
      throw new CmcApiError(
        `CoinMarketCap request failed for ${endpointLabel}: ${error?.message ?? 'network error'}`,
        { code: 'CMC_NETWORK_ERROR', endpoint: endpointLabel, cause: error },
      );
    }

    let body;
    try {
      body = await readJsonBody(response);
    } catch (error) {
      throw new CmcApiError(
        `CoinMarketCap returned a non-JSON response for ${endpointLabel}.`,
        {
          code: 'CMC_INVALID_JSON',
          endpoint: endpointLabel,
          status: response?.status ?? null,
          cause: error,
        },
      );
    }

    const httpStatus = Number.isInteger(response?.status) ? response.status : null;
    const httpOk = typeof response?.ok === 'boolean'
      ? response.ok
      : httpStatus !== null && httpStatus >= 200 && httpStatus < 300;
    const cmcErrorCode = body?.status?.error_code;
    const cmcFailed = cmcErrorCode !== undefined
      && cmcErrorCode !== null
      && cmcErrorCode !== ''
      && Number(cmcErrorCode) !== 0;

    if (!httpOk || cmcFailed) {
      throw new CmcApiError(
        body?.status?.error_message
          || `CoinMarketCap request failed for ${endpointLabel} with HTTP ${httpStatus ?? 'unknown'}.`,
        {
          code: cmcFailed ? `CMC_API_ERROR_${cmcErrorCode}` : 'CMC_HTTP_ERROR',
          endpoint: endpointLabel,
          status: httpStatus,
        },
      );
    }

    return {
      endpoint: endpointLabel,
      request: requestRecord,
      status: httpStatus,
      body,
    };
  }

  return {
    endpoints: CMC_ENDPOINTS,

    /** GET /v2/cryptocurrency/quotes/latest */
    async quotesLatest(params = {}) {
      requireOneOf(params, ['id', 'symbol', 'slug'], CMC_ENDPOINTS.quotesLatest);
      return request('quotesLatest', { convert: 'USD', ...params });
    },

    /** GET /v1/cryptocurrency/listings/latest */
    async listingsLatest(params = {}) {
      return request('listingsLatest', {
        start: 1,
        limit: 100,
        convert: 'USD',
        sort: 'market_cap',
        sort_dir: 'desc',
        cryptocurrency_type: 'all',
        ...params,
      });
    },

    /** GET /v1/cryptocurrency/info */
    async info(params = {}) {
      requireOneOf(params, ['id', 'symbol', 'slug'], CMC_ENDPOINTS.info);
      return request('info', params);
    },

    /**
     * DEX leg, confirmed against CoinMarketCap's public API documentation:
     * GET /v4/dex/spot-pairs/latest
     *
     * The documented request selectors include network_id, network_slug,
     * dex_id, dex_slug, base_asset_id, base_asset_symbol, and contract
     * addresses for the base or quote asset.
     */
    async dexSpotPairsLatest(params = {}) {
      requireOneOf(
        params,
        [
          'network_id',
          'network_slug',
          'dex_id',
          'dex_slug',
          'base_asset_id',
          'base_asset_symbol',
          'base_asset_contract_address',
          'quote_asset_contract_address',
        ],
        CMC_ENDPOINTS.dexSpotPairsLatest,
      );
      return request('dexSpotPairsLatest', params);
    },

    /**
     * DEX leg, confirmed against CoinMarketCap's public API documentation:
     * GET /v4/dex/pairs/quotes/latest
     *
     * Pair quotes are requested with contract_address and may be scoped with
     * network_id or network_slug.
     */
    async dexPairQuotesLatest(params = {}) {
      requireOneOf(params, ['contract_address'], CMC_ENDPOINTS.dexPairQuotesLatest);
      return request('dexPairQuotesLatest', params);
    },
  };
}

export function createDefaultCmcClient(options = {}) {
  return createCmcClient(options);
}
