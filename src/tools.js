/**
 * PoorBoyAI-shaped agent tools backed by CoinMarketCap.
 *
 * The output intentionally mirrors the compact field style used by PB's
 * existing token tools. A missing or malformed live price is an error; these
 * functions never substitute a guessed or cached price.
 */

export class PbToolError extends Error {
  constructor(message, { code = 'PB_TOOL_ERROR', cause } = {}) {
    super(message, cause === undefined ? undefined : { cause });
    this.name = 'PbToolError';
    this.code = code;
  }
}

export function normalizeSymbol(symbol) {
  const normalized = String(symbol ?? '').trim().toUpperCase();
  if (!/^[A-Z0-9][A-Z0-9._-]{0,19}$/.test(normalized)) {
    throw new PbToolError(`INVALID_SYMBOL: ${JSON.stringify(symbol)} is not a supported token symbol.`, {
      code: 'INVALID_SYMBOL',
    });
  }
  return normalized;
}

function recordsFromData(data) {
  if (Array.isArray(data)) return data.flatMap((item) => recordsFromData(item));
  if (!data || typeof data !== 'object') return [];
  if ('symbol' in data || 'quote' in data || 'name' in data) return [data];
  return Object.values(data).flatMap((item) => recordsFromData(item));
}

function quoteFor(asset, currency = 'USD') {
  const quote = asset?.quote;
  if (Array.isArray(quote)) return quote.find((item) => item?.symbol === currency) ?? null;
  if (quote && typeof quote === 'object') return quote[currency] ?? null;
  return null;
}

function finiteNumber(value) {
  const number = Number(value);
  return Number.isFinite(number) ? number : null;
}

function marketCapForComparison(asset) {
  return finiteNumber(quoteFor(asset)?.market_cap) ?? -1;
}

function findAsset(data, symbol) {
  const records = recordsFromData(data);
  const matches = records.filter((record) => String(record?.symbol ?? '').toUpperCase() === symbol);
  const candidates = matches.length > 0 ? matches : records;
  if (candidates.length === 0) return null;
  return [...candidates].sort((a, b) => marketCapForComparison(b) - marketCapForComparison(a))[0];
}

function priceFields(asset, envelope, symbol) {
  const quote = quoteFor(asset);
  const price = finiteNumber(quote?.price);
  if (!asset || !quote || price === null) {
    throw new PbToolError(
      `CMC_PRICE_UNAVAILABLE: CoinMarketCap did not return a usable USD price for ${symbol}.`,
      { code: 'CMC_PRICE_UNAVAILABLE' },
    );
  }

  return {
    symbol,
    price_usd: price,
    change_24h_pct: finiteNumber(quote.percent_change_24h),
    market_cap_usd: finiteNumber(quote.market_cap),
    asOf: quote.last_updated
      ?? asset.last_updated
      ?? envelope?.body?.status?.timestamp
      ?? null,
  };
}

function requireClientMethod(client, method, toolName) {
  if (!client || typeof client[method] !== 'function') {
    throw new PbToolError(`${toolName} requires a CoinMarketCap client with a ${method} method.`, {
      code: 'CMC_CLIENT_UNAVAILABLE',
    });
  }
}

export async function token_price(client, symbolInput) {
  requireClientMethod(client, 'quotesLatest', 'token_price');
  const symbol = normalizeSymbol(symbolInput);
  const envelope = await client.quotesLatest({ symbol, convert: 'USD' });
  const asset = findAsset(envelope?.body?.data, symbol);
  return priceFields(asset, envelope, symbol);
}

export async function token_info(client, symbolInput) {
  requireClientMethod(client, 'quotesLatest', 'token_info');
  requireClientMethod(client, 'info', 'token_info');
  const symbol = normalizeSymbol(symbolInput);

  const [quoteEnvelope, infoEnvelope] = await Promise.all([
    client.quotesLatest({ symbol, convert: 'USD' }),
    client.info({ symbol }),
  ]);

  const asset = findAsset(quoteEnvelope?.body?.data, symbol);
  const fields = priceFields(asset, quoteEnvelope, symbol);
  const metadata = findAsset(infoEnvelope?.body?.data, symbol);

  if (!metadata) {
    throw new PbToolError(
      `CMC_TOKEN_INFO_UNAVAILABLE: CoinMarketCap did not return metadata for ${symbol}.`,
      { code: 'CMC_TOKEN_INFO_UNAVAILABLE' },
    );
  }

  const tags = Array.isArray(metadata.tags)
    ? metadata.tags.map((tag) => (typeof tag === 'string' ? tag : tag?.name)).filter(Boolean)
    : [];

  return {
    ...fields,
    name: metadata.name ?? asset?.name ?? null,
    slug: metadata.slug ?? asset?.slug ?? null,
    category: metadata.category ?? null,
    description: metadata.description ?? null,
    logo: metadata.logo ?? null,
    date_added: metadata.date_added ?? null,
    tags,
    platform: metadata.platform ?? null,
    links: metadata.urls ?? {},
  };
}

export function createTools(client) {
  return {
    token_price: (symbol) => token_price(client, symbol),
    token_info: (symbol) => token_info(client, symbol),
  };
}
