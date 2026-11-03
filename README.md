# Tradyy — Global Currency & Asset Intelligence Platform

A production-grade, real-time financial intelligence platform for tracking stocks, cryptocurrencies, commodities, forex, and global market data — all in one unified dashboard.

---

## Overview

Tradyy is a full-stack financial platform built for retail and professional users who need reliable, fast, and actionable market intelligence. It aggregates live data from multiple financial data providers, renders it through a clean enterprise-grade UI, and gives users tools to track their portfolio, monitor watchlists, convert currencies, and stay updated on financial news — all with sub-500ms latency.

The platform covers every major asset class:

- **Equities** — NYSE, NASDAQ, and international stocks
- **Cryptocurrencies** — Top 50 coins by market cap via CoinGecko
- **Commodities** — Gold, Silver, Crude Oil, Brent, Natural Gas, Platinum, Copper, Wheat, Corn
- **ETFs & Indices** — SPY, QQQ, IWM, ^GSPC, ^IXIC, ^DJI, ^FTSE, ^N225, and more
- **Forex** — 30+ currencies with real-time exchange rate conversion

---

## Live Demo

**Deployed on Vercel:** [https://tradyy.vercel.app](https://tradyy.vercel.app)

---

## Features

### Real-Time Asset Pricing
- Live prices for 100+ assets across stocks, crypto, ETFs, indices, and commodities
- 30-second cache with stale-while-revalidate strategy for near-realtime performance
- Price change indicators (24h), volume, market cap, 52-week high/low
- Data sourced from Yahoo Finance (equities/commodities) and CoinGecko (crypto)

### Interactive Price Charts
- TradingView-grade candlestick charts powered by Lightweight Charts v5
- Supported timeframes: 1D, 1W, 1M, 3M, 6M, 1Y, MAX
- OHLCV (Open, High, Low, Close, Volume) data rendering
- Smooth chart transitions and responsive sizing

### Currency Conversion Engine
- Convert any asset value into any of 30+ global currencies instantly
- Powered by Frankfurter.app — sub-100ms response times
- Supports all major and emerging market currencies: USD, EUR, GBP, JPY, CNY, INR, BRL, MXN, and more
- Locale-aware number formatting for clean, readable output

### Portfolio Tracker
- Add and remove assets from a personal portfolio
- Track current value in your preferred currency
- View portfolio breakdown by asset class
- Historical performance overview
- Persisted locally using Zustand + localStorage

### Watchlist
- Save any asset to a custom watchlist
- Real-time price updates on watched assets
- Quick access from the dashboard sidebar
- Persisted across sessions

### Financial News Feed
- Real-time financial news aggregation via GNews API
- Fallback to 12 curated articles with accurate metadata when API is unavailable
- Sentiment tagging: Bullish, Bearish, or Neutral
- Filterable by asset, category, and region
- Clean article cards with source, timestamp, and summary

### Company & Asset Metrics
- Market cap, enterprise value, P/E ratio, EPS, EBITDA
- Dividend yield and dividend per share
- Analyst ratings and price targets
- Industry and sector classification
- 52-week price range with visual indicators
- Preloaded data for 50+ major public companies

### Market Overview Dashboard
- Global market statistics: total market cap, 24h volume, BTC dominance
- Sector heatmaps and performance summaries
- Sortable, filterable asset tables powered by TanStack Table
- Quick-access watchlist panel

### Analytics
- Asset performance comparisons
- Volatility and correlation indicators
- Trend analysis across timeframes

### Alerts System
- Configure price alerts for any tracked asset
- Trigger conditions: price above/below threshold
- Alert management UI with active/inactive toggle

### Search & Discovery
- Global asset search with autocomplete
- Filter by asset type (stock, crypto, ETF, commodity, index)
- Instant results with price, change, and sparkline preview

### Dark & Light Mode
- Full dark and light theme support via `next-themes`
- Persisted user preference
- No neon or gradient aesthetics — clean, professional palette

---

## Tech Stack

### Frontend
| Technology | Version | Purpose |
|---|---|---|
| Next.js | 16.1.6 | App Router, SSR, API Routes |
| React | 19.2.3 | UI rendering |
| TypeScript | 5.x | Type safety |
| TailwindCSS | 4.x | Styling |
| Lightweight Charts | 5.1.0 | Financial charting |
| TanStack Table | 8.21.3 | Sortable data tables |
| Zustand | 5.0.11 | Client state management |
| SWR | 2.4.1 | Data fetching & caching |
| next-themes | 0.4.6 | Dark/light theme |
| Lucide React | 0.577.0 | Icons |
| Axios | 1.13.6 | HTTP client |
| date-fns | 4.1.0 | Date formatting |
| numeral | 2.0.6 | Number formatting |
| clsx | 2.1.1 | Conditional classnames |

### Backend (API Routes)
| Layer | Implementation |
|---|---|
| Runtime | Node.js via Next.js API Routes |
| Caching | In-memory Map with 30–60s TTL |
| Rate limiting | Bounded concurrency (6 parallel requests) |
| HTTP strategy | Stale-while-revalidate headers |

### Testing
| Tool | Purpose |
|---|---|
| Vitest 4.1.0 | Unit and integration tests |
| React Testing Library | Component testing |
| jsdom | Browser environment simulation |

---

## Data Sources

| Source | Data Provided | Endpoint |
|---|---|---|
| Yahoo Finance v8 | Stocks, ETFs, Indices, Commodities | `query1.finance.yahoo.com/v8/finance/chart` |
| CoinGecko | Cryptocurrencies (Top 50) | `api.coingecko.com/api/v3` |
| Frankfurter.app | Forex / Currency Rates | `api.frankfurter.app` |
| GNews | Financial News | `gnews.io/api/v4` |

All external API calls are server-side to protect API keys and enable caching at the edge.

---

## Supported Assets

### Stocks (40+)
AAPL, MSFT, GOOGL, AMZN, META, TSLA, NVDA, JPM, V, JNJ, WMT, PG, MA, UNH, HD, DIS, PYPL, BAC, NFLX, INTC, CSCO, PFE, XOM, CVX, KO, PEP, NKE, MCD, SBUX, IBM, ORCL, CRM, ADBE, QCOM, AMD, TXN, AVGO, COST, T, VZ

### ETFs & Indices (20+)
SPY, QQQ, IWM, GLD, SLV, USO, TLT, EEM, VTI, VEA, ^GSPC, ^IXIC, ^DJI, ^FTSE, ^N225, ^HSI, ^DAX, ^CAC40, ^STOXX50E, ^NSEI

### Commodities (10+)
Gold (GC=F), Silver (SI=F), Crude Oil WTI (CL=F), Brent Crude (BZ=F), Natural Gas (NG=F), Platinum (PL=F), Copper (HG=F), Palladium (PA=F), Wheat (ZW=F), Corn (ZC=F)

### Cryptocurrencies (50+)
Bitcoin, Ethereum, Solana, Cardano, XRP, Dogecoin, Polkadot, Chainlink, Avalanche, Polygon, Shiba Inu, Litecoin, and 38+ more via CoinGecko top-50 endpoint

### Currencies (30+)
USD, EUR, GBP, JPY, CHF, CAD, AUD, NZD, CNY, HKD, SGD, KRW, INR, BRL, MXN, ZAR, SEK, NOK, DKK, PLN, CZK, HUF, TRY, ILS, AED, SAR, THB, MYR, PHP, IDR

---

## Project Structure

```
tradyy/
├── src/
│   ├── app/
│   │   ├── (app)/                  # Authenticated app routes
│   │   │   ├── dashboard/          # Main dashboard
│   │   │   ├── markets/            # Market overview
│   │   │   ├── watchlist/          # Saved watchlist
│   │   │   ├── portfolio/          # Portfolio tracker
│   │   │   ├── converter/          # Currency converter
│   │   │   ├── news/               # Financial news
│   │   │   ├── analytics/          # Analytics & insights
│   │   │   ├── alerts/             # Price alerts
│   │   │   ├── companies/          # Company metrics
│   │   │   ├── advice/             # Financial guidance
│   │   │   ├── asset/[type]/[id]/  # Dynamic asset detail
│   │   │   └── settings/           # User preferences
│   │   ├── api/
│   │   │   ├── prices/             # Asset price endpoint
│   │   │   ├── chart/              # OHLCV chart data
│   │   │   ├── forex/              # Currency rates
│   │   │   ├── news/               # News aggregation
│   │   │   ├── search/             # Asset search
│   │   │   └── global/             # Global market stats
│   │   └── page.tsx                # Landing page
│   ├── components/
│   │   ├── charts/                 # PriceChart component
│   │   ├── currency/               # CurrencyConverter
│   │   ├── dashboard/              # MarketOverview, MarketStats, WatchlistPanel
│   │   ├── layout/                 # AppShell, Header, Sidebar, BottomNav
│   │   ├── news/                   # NewsFeed
│   │   ├── portfolio/              # PortfolioView
│   │   └── ui/                     # Badge, Button, Card, Select, Spinner
│   ├── hooks/                      # Custom React hooks
│   ├── lib/
│   │   ├── api/                    # External API client modules
│   │   ├── data/                   # Static company data
│   │   └── formatters.ts           # Formatting utilities
│   ├── store/                      # Zustand state stores
│   └── types/                      # TypeScript type definitions
├── public/                         # Static assets
├── .env.example                    # Environment variable template
├── next.config.ts                  # Next.js configuration
├── tailwind.config.ts              # Tailwind configuration
├── tsconfig.json                   # TypeScript configuration
└── vitest.config.ts                # Test configuration
```

---

## Getting Started

### Prerequisites
- Node.js 18+
- pnpm (recommended) or npm

### Installation

```bash
git clone https://github.com/nonsodaniel/tradyy.git
cd tradyy
pnpm install
```

### Environment Setup

Copy `.env.example` to `.env.local` and fill in your API keys:

```bash
cp .env.example .env.local
```

```env
# GNews API — financial news feed (https://gnews.io)
GNEWS_API_KEY=your_gnews_api_key

# Alpha Vantage — supplemental stock data (https://alphavantage.co)
ALPHA_VANTAGE_API_KEY=your_alpha_vantage_key
```

> **Note:** The platform runs fully without API keys using free-tier data sources (Yahoo Finance, CoinGecko, Frankfurter.app) and fallback mock data. API keys only unlock additional news coverage and supplemental stock data.

### Run Development Server

```bash
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000)

### Run Tests

```bash
pnpm test           # run all tests
pnpm test:watch     # watch mode
pnpm test:coverage  # with coverage report
```

### Build for Production

```bash
pnpm build
pnpm start
```

---

## API Reference

All API routes are available under `/api/`:

### `GET /api/prices`
Fetch live prices for a list of assets.

| Parameter | Type | Description |
|---|---|---|
| `type` | `stock \| crypto \| commodity \| etf \| index` | Asset class |
| `symbols` | `string` | Comma-separated ticker symbols |

**Example:**
```
GET /api/prices?type=stock&symbols=AAPL,MSFT,GOOGL
GET /api/prices?type=crypto&symbols=bitcoin,ethereum
```

---

### `GET /api/chart`
Fetch OHLCV chart data for a single asset.

| Parameter | Type | Description |
|---|---|---|
| `symbol` | `string` | Ticker symbol |
| `type` | `stock \| crypto` | Asset type |
| `range` | `1d \| 5d \| 1mo \| 3mo \| 6mo \| 1y \| max` | Time range |

---

### `GET /api/forex`
Fetch live exchange rates.

| Parameter | Type | Description |
|---|---|---|
| `base` | `string` | Base currency (e.g., `USD`) |
| `target` | `string` | Target currency (e.g., `EUR`) |

---

### `GET /api/news`
Fetch financial news articles.

| Parameter | Type | Description |
|---|---|---|
| `query` | `string` | Search term (e.g., `bitcoin`, `markets`) |
| `limit` | `number` | Max articles to return |

---

### `GET /api/search`
Search for assets by name or ticker.

| Parameter | Type | Description |
|---|---|---|
| `q` | `string` | Search query |

---

### `GET /api/global`
Fetch global market statistics (total market cap, BTC dominance, 24h volume).

---

## Performance

- **Price update latency:** < 500ms
- **Currency conversion latency:** < 100ms
- **API response cache TTL:** 30–60 seconds
- **Chart rendering:** Lazy-loaded, virtualized
- **Data batching:** Max 6 concurrent external API calls
- **HTTP caching:** `Cache-Control: s-maxage=30, stale-while-revalidate=60`

---

## Design System

The UI follows a strict no-gradient, no-neon design philosophy:

- **Typography:** Clean sans-serif with clear hierarchy
- **Colors:** Neutral palette with semantic green/red for market movement
- **Dark mode:** Full system with `next-themes`, no FOUC
- **Animations:** Subtle, purposeful — 150–200ms easing
- **Mobile-first:** Responsive layouts with bottom navigation on mobile
- **Components:** Minimal, reusable — Badge, Button, Card, Select, Spinner

---

## Deployment

The project is configured for one-click deployment on Vercel.

### Deploy to Vercel

```bash
pnpm dlx vercel --prod
```

Or connect the GitHub repo at [vercel.com/new](https://vercel.com/new) and deploy automatically on every push to `main`.

### Environment Variables on Vercel

Add the following in Vercel's project settings under **Environment Variables**:

- `GNEWS_API_KEY`
- `ALPHA_VANTAGE_API_KEY`

---

## Roadmap

- [ ] WebSocket streaming for real-time tick data
- [ ] PostgreSQL + TimescaleDB for persisted historical data
- [ ] Redis caching layer for high-frequency requests
- [ ] User authentication with role-based access
- [ ] Advanced portfolio analytics (Sharpe ratio, drawdown, correlations)
- [ ] Multi-exchange order book viewer
- [ ] Export portfolio as PDF/CSV
- [ ] Push notifications for price alerts
- [ ] Institutional API access tier
- [ ] Mobile app (React Native)

---

## License

MIT

---

## Contributing

Pull requests are welcome. For major changes, open an issue first to discuss what you would like to change.

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/my-feature`
3. Commit your changes: `git commit -m 'feat: add my feature'`
4. Push to the branch: `git push origin feature/my-feature`
5. Open a pull request

---

*Built for traders, analysts, and developers who want market intelligence without the noise.*
