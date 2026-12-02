# PoorBoyAI × CoinMarketCap demo transcript

**Mode: LIVE CMC API.** Responses below came from CoinMarketCap during this run.

Generated: 2026-12-02T14:20:23.176Z
Basket: BTC, ETH, AERO

## Endpoints used

- `GET /v2/cryptocurrency/quotes/latest`
- `GET /v1/cryptocurrency/listings/latest`
- `GET /v1/cryptocurrency/info`

## API calls

1. `GET https://pro-api.coinmarketcap.com/v2/cryptocurrency/quotes/latest?convert=USD&symbol=BTC` → HTTP 200
2. `GET https://pro-api.coinmarketcap.com/v2/cryptocurrency/quotes/latest?convert=USD&symbol=BTC` → HTTP 200
3. `GET https://pro-api.coinmarketcap.com/v1/cryptocurrency/info?symbol=BTC` → HTTP 200
4. `GET https://pro-api.coinmarketcap.com/v2/cryptocurrency/quotes/latest?convert=USD&symbol=ETH` → HTTP 200
5. `GET https://pro-api.coinmarketcap.com/v1/cryptocurrency/info?symbol=ETH` → HTTP 200
6. `GET https://pro-api.coinmarketcap.com/v2/cryptocurrency/quotes/latest?convert=USD&symbol=ETH` → HTTP 200
7. `GET https://pro-api.coinmarketcap.com/v2/cryptocurrency/quotes/latest?convert=USD&symbol=AERO` → HTTP 200
8. `GET https://pro-api.coinmarketcap.com/v1/cryptocurrency/info?symbol=AERO` → HTTP 200
9. `GET https://pro-api.coinmarketcap.com/v2/cryptocurrency/quotes/latest?convert=USD&symbol=AERO` → HTTP 200
10. `GET https://pro-api.coinmarketcap.com/v1/cryptocurrency/listings/latest?start=1&limit=3&convert=USD&sort=market_cap&sort_dir=desc&cryptocurrency_type=all` → HTTP 200

## token_price outputs

```json
[
  {
    "symbol": "BTC",
    "price_usd": 59350.03924184746,
    "change_24h_pct": -1.789115533804,
    "market_cap_usd": 1194118338293.0278,
    "asOf": "2026-12-02T14:19:02.000Z"
  },
  {
    "symbol": "ETH",
    "price_usd": 1661.5796463815095,
    "change_24h_pct": -2.048783074117,
    "market_cap_usd": 203163785522.697,
    "asOf": "2026-12-02T14:19:02.000Z"
  },
  {
    "symbol": "AERO",
    "price_usd": 0.40273043278939663,
    "change_24h_pct": 0.827953933716,
    "market_cap_usd": 333315178.2522112,
    "asOf": "2026-12-02T14:19:02.000Z"
  }
]
```

## token_info outputs

```json
[
  {
    "symbol": "BTC",
    "price_usd": 59350.03924184746,
    "change_24h_pct": -1.789115533804,
    "market_cap_usd": 1194118338293.0278,
    "asOf": "2026-12-02T14:19:02.000Z",
    "name": "Bitcoin",
    "slug": "bitcoin",
    "category": "coin",
    "description": "Bitcoin (BTC) is a cryptocurrency launched in 2010. Users are able to generate BTC through the process of mining. Bitcoin has a current supply of 20,119,925. The last known price of Bitcoin is 59,399.61903267 USD and is down -1.66 over the last 24 hours. It is currently trading on 12803 active market(s) with $25,929,027,233.14 traded over the last 24 hours. More information can be found at https://bitcoin.org/.",
    "logo": "https://s2.coinmarketcap.com/static/img/coins/64x64/1.png",
    "date_added": "2010-07-13T00:00:00.000Z",
    "tags": [
      "mineable",
      "pow",
      "sha-256",
      "store-of-value",
      "state-channel",
      "coinbase-ventures-portfolio",
      "three-arrows-capital-portfolio",
      "polychain-capital-portfolio",
      "binance-labs-portfolio",
      "blockchain-capital-portfolio",
      "boostvc-portfolio",
      "cms-holdings-portfolio",
      "dcg-portfolio",
      "dragonfly-capital-portfolio",
      "electric-capital-portfolio",
      "fabric-ventures-portfolio",
      "framework-ventures-portfolio",
      "galaxy-digital-portfolio",
      "huobi-capital-portfolio",
      "alameda-research-portfolio",
      "a16z-portfolio",
      "1confirmation-portfolio",
      "winklevoss-capital-portfolio",
      "usv-portfolio",
      "placeholder-ventures-portfolio",
      "pantera-capital-portfolio",
      "multicoin-capital-portfolio",
      "paradigm-portfolio",
      "bitcoin-ecosystem",
      "layer-1",
      "ftx-bankruptcy-estate",
      "2017-2018-alt-season",
      "us-strategic-crypto-reserve",
      "binance-ecosystem",
      "binance-listing",
      "sec-cftc-token-taxonomy",
      "sec-cftc-digital-commodities"
    ],
    "platform": {
      "id": "1",
      "name": "Bitcoin",
      "symbol": "BTC",
      "slug": "bitcoin"
    },
    "links": {
      "website": [
        "https://bitcoin.org/"
      ],
      "twitter": [],
      "message_board": [
        "https://bitcointalk.org"
      ],
      "chat": [],
      "facebook": [],
      "explorer": [
        "https://blockchain.info/",
        "https://live.blockcypher.com/btc/",
        "https://blockchair.com/bitcoin",
        "https://explorer.viabtc.com/btc",
        "https://www.okx.com/web3/explorer/btc"
      ],
      "reddit": [
        "https://reddit.com/r/bitcoin"
      ],
      "technical_doc": [
        "https://bitcoin.org/bitcoin.pdf"
      ],
      "source_code": [
        "https://github.com/bitcoin/bitcoin"
      ],
      "announcement": []
    }
  },
  {
    "symbol": "ETH",
    "price_usd": 1661.7228937890623,
    "change_24h_pct": -2.040338544888,
    "market_cap_usd": 203181300593.7609,
    "asOf": "2026-12-02T14:19:02.000Z",
    "name": "Ethereum",
    "slug": "ethereum",
    "category": "coin",
    "description": "Ethereum (ETH) is a cryptocurrency . Ethereum has a current supply of 122,271,469.78186398. The last known price of Ethereum is 1,663.92050645 USD and is down -1.84 over the last 24 hours. It is currently trading on 14505 active market(s) with $8,853,205,604.54 traded over the last 24 hours. More information can be found at https://www.ethereum.org/.",
    "logo": "https://s2.coinmarketcap.com/static/img/coins/64x64/1027.png",
    "date_added": "2015-08-07T00:00:00.000Z",
    "tags": [
      "pos",
      "smart-contracts",
      "ethereum-ecosystem",
      "coinbase-ventures-portfolio",
      "three-arrows-capital-portfolio",
      "polychain-capital-portfolio",
      "binance-labs-portfolio",
      "blockchain-capital-portfolio",
      "boostvc-portfolio",
      "cms-holdings-portfolio",
      "dcg-portfolio",
      "dragonfly-capital-portfolio",
      "electric-capital-portfolio",
      "fabric-ventures-portfolio",
      "framework-ventures-portfolio",
      "hashkey-capital-portfolio",
      "kenetic-capital-portfolio",
      "huobi-capital-portfolio",
      "alameda-research-portfolio",
      "a16z-portfolio",
      "1confirmation-portfolio",
      "winklevoss-capital-portfolio",
      "usv-portfolio",
      "placeholder-ventures-portfolio",
      "pantera-capital-portfolio",
      "multicoin-capital-portfolio",
      "paradigm-portfolio",
      "ethereum-pow-ecosystem",
      "layer-1",
      "ftx-bankruptcy-estate",
      "sora-ecosystem",
      "rsk-rbtc-ecosystem",
      "world-liberty-financial-portfolio",
      "us-strategic-crypto-reserve",
      "binance-ecosystem",
      "binance-listing",
      "abstract-chain-ecosystem",
      "unichain-ecosystem",
      "soneium-ecosystem",
      "sophon-ecosystem",
      "sec-cftc-token-taxonomy",
      "sec-cftc-digital-commodities",
      "anubis-ecosystem",
      "robinhood-ecosystem"
    ],
    "platform": {
      "id": "1027",
      "name": "Ethereum",
      "symbol": "ETH",
      "slug": "ethereum",
      "token_address": "0xeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeee"
    },
    "links": {
      "website": [
        "https://www.ethereum.org/",
        "https://en.wikipedia.org/wiki/Ethereum"
      ],
      "twitter": [
        "https://twitter.com/ethereum"
      ],
      "message_board": [
        "https://forum.ethereum.org/",
        "https://ethresear.ch/"
      ],
      "chat": [
        "https://gitter.im/orgs/ethereum/rooms"
      ],
      "facebook": [],
      "explorer": [
        "https://etherscan.io/",
        "https://solscan.io/token/2FPyTwcZLUg1MDrwsyoP4D6s1tM7hAkHYRjkNb5w6Pxk",
        "https://bscscan.com/token/0x2170ed0880ac9a755fd29b2688956bd959f933f8",
        "https://www.okx.com/web3/explorer/eth"
      ],
      "reddit": [
        "https://reddit.com/r/ethereum"
      ],
      "technical_doc": [
        "https://ethereum.org/en/whitepaper/"
      ],
      "source_code": [
        "https://github.com/ethereum/go-ethereum"
      ],
      "announcement": [
        "https://bitcointalk.org/index.php?topic=428589.0"
      ]
    }
  },
  {
    "symbol": "AERO",
    "price_usd": 0.40273043278939663,
    "change_24h_pct": 0.827953933716,
    "market_cap_usd": 333315178.2522112,
    "asOf": "2026-12-02T14:19:02.000Z",
    "name": "Aerovek Aviation",
    "slug": "aerovek-aviation",
    "category": "token",
    "description": "Aerovek Aviation (AERO) is a cryptocurrency launched in 2022and operates on the MultiversX platform. Aerovek Aviation has a current supply of 100,000,000 with 0 in circulation. The last known price of Aerovek Aviation is 0.0000179 USD and is down -2.99 over the last 24 hours. It is currently trading on 1 active market(s) with $0.00 traded over the last 24 hours. More information can be found at https://aerovek.com.",
    "logo": "https://s2.coinmarketcap.com/static/img/coins/64x64/17706.png",
    "date_added": "2022-01-28T06:53:53.000Z",
    "tags": [
      "elrond-ecosystem",
      "multiversx-ecosystem"
    ],
    "platform": {
      "id": "6892",
      "name": "MultiversX",
      "symbol": "EGLD",
      "slug": "multiversx-egld",
      "token_address": "AERO-458bbf"
    },
    "links": {
      "website": [
        "https://aerovek.com",
        "https://aerovek.com/dashboard"
      ],
      "twitter": [
        "https://twitter.com/AeroFoundation"
      ],
      "message_board": [
        "https://aerovek.com/lounge"
      ],
      "chat": [
        "https://t.me/aerovekaviation"
      ],
      "facebook": [
        "https://www.facebook.com/aerovek"
      ],
      "explorer": [
        "https://explorer.multiversx.com/tokens/AERO-458bbf",
        "https://explorer.elrond.com/tokens/AERO-458bbf"
      ],
      "reddit": [
        "https://reddit.com/r/Aerovek"
      ],
      "technical_doc": [
        "https://uploads-ssl.webflow.com/61cf555540038a4e252a418b/620437a07bee6f3a09609b4c_Aerovek_Whitepaper_2022_Final.pdf"
      ],
      "source_code": [
        "https://github.com/Aerovek"
      ],
      "announcement": [
        "https://www.aerovek.io/blog"
      ]
    }
  }
]
```

Credential handling: the API key is read from the environment in live mode and never written. Evidence request headers are redacted.
