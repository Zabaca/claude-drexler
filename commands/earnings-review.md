---
name: earnings
description: Analyze a company's latest quarterly earnings - actuals vs estimates, beat/miss, and trends
argument-hint: "<ticker>"
---

# Earnings Review

**CLI path:** `bun run ${CLAUDE_PLUGIN_ROOT}/cli/index.ts`

Analyze quarterly earnings for the ticker provided in $ARGUMENTS. If no ticker given, ask the user.

## Data Collection

```bash
# Latest earnings data
bun run ${CLAUDE_PLUGIN_ROOT}/cli/index.ts earnings snapshot <TICKER>

# Analyst estimates for context
bun run ${CLAUDE_PLUGIN_ROOT}/cli/index.ts estimates <TICKER> --period quarterly

# Recent quarterly income statements for trend
bun run ${CLAUDE_PLUGIN_ROOT}/cli/index.ts financials income <TICKER> --period quarterly --limit 4

# Cash flow for earnings quality
bun run ${CLAUDE_PLUGIN_ROOT}/cli/index.ts financials cashflow <TICKER> --period quarterly --limit 4

# Press release for management commentary
bun run ${CLAUDE_PLUGIN_ROOT}/cli/index.ts earnings press <TICKER> --limit 1

# Current price reaction
bun run ${CLAUDE_PLUGIN_ROOT}/cli/index.ts prices snapshot <TICKER>
```

## Analysis Framework

### 1. Headline Numbers
| Metric | Actual | Estimate | Beat/Miss | Surprise % |
|--------|--------|----------|-----------|------------|
| EPS | | | | |
| Revenue | | | | |

### 2. Revenue Analysis
- Total revenue vs estimate and YoY growth
- Segment breakdown (if available from earnings)
- Geographic trends
- Recurring vs one-time revenue

### 3. Profitability
- Gross margin QoQ and YoY change
- Operating margin trend
- Any one-time charges or gains?
- SBC (stock-based compensation) impact

### 4. Earnings Quality
- Compare net income to operating cash flow
- FCF trend over last 4 quarters
- Working capital changes
- CapEx as % of revenue

### 5. Guidance
- Management forward guidance (from press release)
- Compare to analyst consensus
- Raised/lowered/maintained?

### 6. Key Metrics Trend (4-Quarter Table)
| Metric | Q-3 | Q-2 | Q-1 | Current |
|--------|-----|-----|-----|---------|
| Revenue | | | | |
| Rev Growth YoY | | | | |
| Gross Margin | | | | |
| Op Margin | | | | |
| EPS | | | | |
| FCF | | | | |

### 7. Market Reaction
- Current stock price and recent movement
- Implied sentiment

### 8. Summary
- Top 3 positives from the quarter
- Top 3 concerns
- Overall: strong / in-line / weak quarter
