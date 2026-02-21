---
name: compare
description: Compare two or more public companies side-by-side on financials, valuation, and performance
argument-hint: "<ticker1> <ticker2> [ticker3...]"
---

# Compare Companies

**CLI path:** `bun run ${CLAUDE_PLUGIN_ROOT}/cli/index.ts`

Compare the companies provided in $ARGUMENTS. Parse tickers from the arguments (e.g., "AAPL MSFT" or "AAPL vs MSFT"). If no tickers given, ask the user.

## Data Collection

For EACH company in the comparison, run:

```bash
bun run ${CLAUDE_PLUGIN_ROOT}/cli/index.ts company <TICKER>
bun run ${CLAUDE_PLUGIN_ROOT}/cli/index.ts prices snapshot <TICKER>
bun run ${CLAUDE_PLUGIN_ROOT}/cli/index.ts ratios snapshot <TICKER>
bun run ${CLAUDE_PLUGIN_ROOT}/cli/index.ts financials income <TICKER> --period annual --limit 3
bun run ${CLAUDE_PLUGIN_ROOT}/cli/index.ts financials cashflow <TICKER> --period annual --limit 1
bun run ${CLAUDE_PLUGIN_ROOT}/cli/index.ts estimates <TICKER>
```

Run commands for all companies in parallel to minimize wait time.

## Comparison Framework

### 1. Company Overview

| | Company A | Company B |
|---|-----------|-----------|
| Sector | | |
| Market Cap | | |
| Employees | | |
| Price | | |

### 2. Revenue & Growth

| Metric | Company A | Company B |
|--------|-----------|-----------|
| Revenue (LTM) | | |
| Rev Growth (YoY) | | |
| 3yr Rev CAGR | | |
| Est. Rev Growth (Next Yr) | | |

### 3. Profitability

| Metric | Company A | Company B |
|--------|-----------|-----------|
| Gross Margin | | |
| Operating Margin | | |
| Net Margin | | |
| ROE | | |
| ROIC | | |
| FCF Margin | | |

### 4. Valuation

| Metric | Company A | Company B |
|--------|-----------|-----------|
| P/E (TTM) | | |
| Forward P/E | | |
| P/S | | |
| P/B | | |
| EV/EBITDA | | |
| PEG Ratio | | |

### 5. Balance Sheet

| Metric | Company A | Company B |
|--------|-----------|-----------|
| Cash | | |
| Total Debt | | |
| Net Debt | | |
| D/E Ratio | | |
| Current Ratio | | |

### 6. Analyst Expectations

| Metric | Company A | Company B |
|--------|-----------|-----------|
| EPS Est (This Year) | | |
| EPS Est (Next Year) | | |
| EPS Growth | | |
| Rev Est (This Year) | | |

### 7. Verdict

For each key dimension, declare a winner:
- **Growth**: Which is growing faster?
- **Profitability**: Which is more profitable?
- **Valuation**: Which is cheaper relative to growth?
- **Balance Sheet**: Which is in better financial health?
- **Momentum**: Which has better analyst sentiment?

End with an overall summary of trade-offs. Don't declare an overall "winner" — present the trade-offs and let the user decide based on their priorities.

## Output Rules
- Use compact numbers (B, M, K)
- Highlight the better value in each row with bold
- Calculate derived metrics (PEG, FCF margin, CAGR) yourself
- If comparing 3+ companies, keep tables readable — consider splitting into multiple focused tables
