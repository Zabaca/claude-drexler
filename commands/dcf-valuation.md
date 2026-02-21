---
name: dcf
description: Perform a discounted cash flow (DCF) valuation of a public company
argument-hint: "<ticker>"
---

# DCF Valuation

**CLI path:** `bun run ${CLAUDE_PLUGIN_ROOT}/cli/index.ts`

Perform a full DCF valuation for the ticker provided in $ARGUMENTS. If no ticker given, ask the user.

## Data Collection

Run these commands sequentially:

```bash
# 1. Company facts and current price
bun run ${CLAUDE_PLUGIN_ROOT}/cli/index.ts company <TICKER>
bun run ${CLAUDE_PLUGIN_ROOT}/cli/index.ts prices snapshot <TICKER>

# 2. Historical financials (5 years)
bun run ${CLAUDE_PLUGIN_ROOT}/cli/index.ts financials cashflow <TICKER> --period annual --limit 5
bun run ${CLAUDE_PLUGIN_ROOT}/cli/index.ts financials income <TICKER> --period annual --limit 5
bun run ${CLAUDE_PLUGIN_ROOT}/cli/index.ts financials balance <TICKER> --period annual --limit 5

# 3. Current metrics and risk
bun run ${CLAUDE_PLUGIN_ROOT}/cli/index.ts ratios snapshot <TICKER>
bun run ${CLAUDE_PLUGIN_ROOT}/cli/index.ts prices beta <TICKER>

# 4. Forward estimates
bun run ${CLAUDE_PLUGIN_ROOT}/cli/index.ts estimates <TICKER> --period annual
```

## Calculation Methodology

### Step 1: Historical Free Cash Flow
- FCF = Operating Cash Flow - Capital Expenditures
- Calculate 3yr and 5yr FCF growth rates
- Note: Use reported FCF if available in cash flow statement

### Step 2: WACC (Weighted Average Cost of Capital)
- Use sector-specific WACC from the reference table below as starting point
- Adjust for company beta: higher beta → higher cost of equity
- Cost of Equity = Risk-Free Rate + Beta × Equity Risk Premium
  - Risk-free rate: Use 10Y Treasury (~4.0-4.5% current environment)
  - Equity risk premium: 5.5% (historical US average)
- Cost of Debt = Interest Expense / Total Debt × (1 - Tax Rate)
- WACC = (E/V × Re) + (D/V × Rd)
  - E = Market Cap, D = Total Debt, V = E + D

### Step 3: Project Future Cash Flows (5 years)
- Base case: Use analyst revenue growth estimates for years 1-2
- Years 3-5: Taper growth toward industry average
- **Growth caps**: Never exceed 25% for large caps, 35% for mid caps
- Apply historical FCF margin, allow slight expansion/compression based on trend

### Step 4: Terminal Value
- Terminal growth rate: 2.5-3.0% (should not exceed long-term GDP growth)
- Terminal Value = FCF_year5 × (1 + g) / (WACC - g)
- **Validation**: Terminal value should be 50-80% of total Enterprise Value
  - If >80%: growth assumptions are too conservative (near-term FCF too low)
  - If <50%: growth assumptions may be too aggressive

### Step 5: Calculate Intrinsic Value
- Enterprise Value = Sum of discounted FCFs + discounted Terminal Value
- Equity Value = Enterprise Value - Net Debt + Cash
- Intrinsic Value per Share = Equity Value / Shares Outstanding

### Step 6: Sensitivity Analysis
- Create a matrix varying WACC (±1%) and terminal growth (±0.5%)
- Show bull / base / bear cases

## Validation Gates

Before presenting results, verify:
1. Implied P/E is within 0.5x-3x of current sector average
2. Terminal value is 50-80% of EV
3. Projected growth rates don't exceed historical highs
4. WACC is reasonable for the sector

If any gate fails, flag it and explain the discrepancy.

## Output Format

Present as:
1. **Summary table**: Current price vs intrinsic value, upside/downside %
2. **Assumptions table**: Growth rates, WACC, terminal growth, FCF margin
3. **Projected FCF table**: Year 1-5 + terminal
4. **Sensitivity matrix**: 5×5 grid of price per share
5. **Key risks and caveats**

Always state: "This is a model-based estimate, not investment advice. Actual value depends on assumptions."

## Sector WACC Reference

| Sector | WACC Range | Typical |
|--------|-----------|---------|
| Technology (Large Cap) | 8.0-11.0% | 9.5% |
| Technology (Growth/SaaS) | 10.0-14.0% | 12.0% |
| Healthcare / Pharma | 8.0-10.5% | 9.0% |
| Biotech (Pre-revenue) | 12.0-18.0% | 15.0% |
| Consumer Discretionary | 8.5-11.0% | 9.5% |
| Consumer Staples | 6.5-8.5% | 7.5% |
| Financials / Banks | 8.0-11.0% | 9.5% |
| Industrials | 7.5-10.0% | 8.5% |
| Energy (Oil & Gas) | 8.0-12.0% | 10.0% |
| Utilities | 5.5-7.5% | 6.5% |
| Semiconductors | 9.0-12.0% | 10.5% |

Risk-free rate: ~4.0-4.5% (10Y Treasury). Equity risk premium: 5.5%.
Adjustments: High beta (>1.3) add 1-2%, small cap (<$2B) add 2-3%.
