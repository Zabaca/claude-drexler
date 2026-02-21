---
name: deep-dive
description: Perform a comprehensive deep-dive analysis of a public company
argument-hint: "<ticker>"
---

# Company Deep Dive

**CLI path:** `bun run ${CLAUDE_PLUGIN_ROOT}/cli/index.ts`

Perform a thorough company analysis for the ticker provided in $ARGUMENTS. If no ticker given, ask the user.

## Data Collection

Run all of these (batch parallel calls where possible):

```bash
# Identity & context
bun run ${CLAUDE_PLUGIN_ROOT}/cli/index.ts company <TICKER>
bun run ${CLAUDE_PLUGIN_ROOT}/cli/index.ts prices snapshot <TICKER>

# 5-year financials
bun run ${CLAUDE_PLUGIN_ROOT}/cli/index.ts financials all <TICKER> --period annual --limit 5

# Metrics & valuation
bun run ${CLAUDE_PLUGIN_ROOT}/cli/index.ts ratios history <TICKER> --period annual --limit 5
bun run ${CLAUDE_PLUGIN_ROOT}/cli/index.ts ratios snapshot <TICKER>

# Revenue breakdown
bun run ${CLAUDE_PLUGIN_ROOT}/cli/index.ts segments <TICKER> --period annual --limit 3

# Ownership & activity
bun run ${CLAUDE_PLUGIN_ROOT}/cli/index.ts insider <TICKER> --limit 15
bun run ${CLAUDE_PLUGIN_ROOT}/cli/index.ts institutional by-ticker <TICKER> --limit 10

# Sentiment & news
bun run ${CLAUDE_PLUGIN_ROOT}/cli/index.ts news <TICKER> --limit 10
bun run ${CLAUDE_PLUGIN_ROOT}/cli/index.ts estimates <TICKER>

# SEC filings — MD&A from latest 10-K
bun run ${CLAUDE_PLUGIN_ROOT}/cli/index.ts filings items <TICKER> --type 10-K --year 2024 --items 7
```

## Analysis Framework

Structure your output in these sections:

### 1. Company Overview
- What they do, sector, market position
- Key products/services, revenue segments
- Employees, headquarters, market cap

### 2. Financial Performance (5-Year Trend)
Table with: Revenue, Revenue Growth, Gross Margin, Operating Margin, Net Margin, EPS, FCF

Highlight:
- Revenue growth trajectory (accelerating/decelerating?)
- Margin trends (expanding/compressing?)
- Earnings quality (net income vs FCF alignment)

### 3. Balance Sheet Health
- Cash & equivalents vs total debt
- Net debt position
- Current ratio, D/E ratio
- Working capital trend

### 4. Valuation
- Current multiples: P/E, P/S, P/B, EV/EBITDA
- How they compare to 5-year historical average
- Forward P/E based on analyst estimates
- Premium/discount to sector peers (if known)

### 5. Revenue Segments
- Breakdown by product/service/geography
- Which segments are growing fastest
- Concentration risk

### 6. Ownership & Insider Activity
- Top institutional holders
- Recent insider buys/sells (bullish/bearish signal?)
- Any notable changes in ownership

### 7. Analyst Consensus
- EPS and revenue estimates (current year + next year)
- Implied growth expectations

### 8. Recent News & Catalysts
- Key recent developments
- Upcoming events (earnings, product launches, regulatory)

### 9. Risks
- From MD&A filing section
- Competitive threats
- Macro sensitivity (rates, recession, regulation)

### 10. Summary & Key Takeaways
- Bull case (3 points)
- Bear case (3 points)
- Overall assessment

## Output Rules
- Use compact numbers (B, M, K) throughout
- Include a summary table at the top before the detailed sections
- Calculate all growth rates and margin changes yourself
- Be analytical, not just descriptive — what do the numbers mean?
