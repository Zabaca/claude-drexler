# claude-drexler

A financial research agent for [Claude Code](https://docs.anthropic.com/en/docs/claude-code). Install as a plugin and Claude Code becomes a financial research analyst.

Inspired by [Dexter](https://github.com/virattt/dexter), but built as a Claude Code plugin instead of a standalone agent. No inner LLM router, no MCP server, no LangChain — Claude Code IS the agent.

## Install

### As a Claude Code Plugin (recommended)

```bash
# Add this marketplace
/plugin marketplace add zabaca/claude-drexler

# Install the plugin
/plugin install claude-drexler
```

### Manual Setup

```bash
git clone https://github.com/zabaca/claude-drexler.git
cd claude-drexler
bun install
```

### API Key

Get a key at [financialdatasets.ai](https://financialdatasets.ai), then:

```bash
export FINANCIAL_DATASETS_API_KEY=your_key_here
```

Or create a `.env` file (see `env.example`).

## What You Get

Once installed, you can ask Claude Code:

- "What's Apple's current P/E ratio?"
- "Do a DCF valuation of NVDA" → `/dcf NVDA`
- "Compare AAPL and MSFT" → `/compare AAPL MSFT`
- "Deep dive on Tesla" → `/deep-dive TSLA`
- "How were Google's last earnings?" → `/earnings GOOGL`
- "What's the price of Bitcoin?"
- "Screen for large caps with >20% revenue growth"

Claude will use the financial data CLI to fetch real data from the [Financial Datasets API](https://financialdatasets.ai), then analyze and present it.

## Slash Commands

| Command | Description |
|---------|-------------|
| `/dcf <ticker>` | DCF valuation with sensitivity analysis |
| `/deep-dive <ticker>` | Comprehensive 10-section company analysis |
| `/earnings <ticker>` | Quarterly earnings review (beat/miss, trends) |
| `/compare <ticker1> <ticker2>` | Side-by-side peer comparison |

## Architecture

```
.claude-plugin/   → Plugin manifest (plugin.json, marketplace.json)
CLAUDE.md         → System prompt (identity, CLI reference, formatting rules)
cli/              → Bun CLI wrapping Financial Datasets API
commands/         → Slash command workflows (DCF, deep dive, earnings, compare)
hooks.json        → Auto-install on session start
```

- **Claude Code plugin** — distributable via marketplace, auto-installs deps
- **No MCP server** — CLI outputs JSON to stdout, Claude reads it via Bash
- **No inner LLM** — Claude Code reads the CLI reference and calls the right commands
- **Minimal deps** — just `commander` for CLI parsing, native `fetch` for HTTP

## CLI Commands

```bash
bun run drexler prices snapshot AAPL
bun run drexler financials income AAPL --period annual --limit 3
bun run drexler ratios snapshot AAPL
bun run drexler estimates AAPL
bun run drexler company AAPL
bun run drexler insider AAPL --limit 10
bun run drexler news AAPL --limit 5
bun run drexler crypto snapshot BTC-USD
bun run drexler macro rates
```

See `CLAUDE.md` for the full command reference.

## Data Source

All financial data comes from the [Financial Datasets API](https://financialdatasets.ai):
- 30,000+ US public company tickers
- 30+ years of historical data
- Real-time prices, financial statements, ratios, SEC filings, insider trades, and more

## License

MIT
