#!/usr/bin/env bun
import { Command } from "commander";
import { apiFetch, apiPost } from "./api";
import { getCached, setCache, isCacheable } from "./cache";
import { output } from "./format";

const program = new Command();
program.name("drexler").description("Financial research CLI for Claude Code").version("0.1.0");

// ---------- Helper ----------

async function cachedFetch(cacheKey: string, path: string, params: Record<string, unknown> = {}) {
  if (isCacheable(cacheKey)) {
    const cached = getCached(cacheKey);
    if (cached) { output(cached); return; }
  }
  const data = await apiFetch(path, params as Record<string, string>);
  if (isCacheable(cacheKey)) setCache(cacheKey, data);
  output(data);
}

// ---------- Prices ----------

const prices = program.command("prices").description("Stock price data");

prices
  .command("snapshot <ticker>")
  .description("Real-time price snapshot")
  .action(async (ticker: string) => {
    const data = await apiFetch("/prices/snapshot", { ticker: ticker.toUpperCase() });
    output(data);
  });

prices
  .command("history <ticker>")
  .description("Historical prices")
  .option("--from <date>", "Start date (YYYY-MM-DD)")
  .option("--to <date>", "End date (YYYY-MM-DD)")
  .option("--interval <interval>", "day|week|month|year", "day")
  .option("--multiplier <n>", "Interval multiplier", "1")
  .action(async (ticker: string, opts) => {
    const key = `prices_${ticker}_${opts.from}_${opts.to}_${opts.interval}`;
    await cachedFetch(key, "/prices", {
      ticker: ticker.toUpperCase(),
      interval: opts.interval,
      interval_multiplier: opts.multiplier,
      start_date: opts.from,
      end_date: opts.to,
    });
  });

prices
  .command("beta <ticker>")
  .description("Stock beta vs SPY")
  .action(async (ticker: string) => {
    const data = await apiFetch("/prices/beta", { ticker: ticker.toUpperCase() });
    output(data);
  });

// ---------- Financials ----------

const financials = program.command("financials").description("Financial statements");

for (const type of ["income", "balance", "cashflow", "all"] as const) {
  const endpoint =
    type === "income" ? "/financials/income-statements" :
    type === "balance" ? "/financials/balance-sheets" :
    type === "cashflow" ? "/financials/cash-flow-statements" :
    "/financials";

  financials
    .command(`${type} <ticker>`)
    .description(`${type === "all" ? "All financial statements" : type + " statements"}`)
    .option("--period <period>", "annual|quarterly|ttm", "annual")
    .option("--limit <n>", "Number of periods", "5")
    .option("--report-period <date>", "Specific report period (YYYY-MM-DD)")
    .action(async (ticker: string, opts) => {
      const key = `fin_${type}_${ticker}_${opts.period}_${opts.limit}`;
      const params: Record<string, string> = {
        ticker: ticker.toUpperCase(),
        period: opts.period,
        limit: opts.limit,
      };
      if (opts.reportPeriod) params.report_period = opts.reportPeriod;
      await cachedFetch(key, endpoint, params);
    });
}

// ---------- Segments ----------

program
  .command("segments <ticker>")
  .description("Segmented revenue breakdown")
  .option("--period <period>", "annual|quarterly", "annual")
  .option("--limit <n>", "Number of periods", "4")
  .action(async (ticker: string, opts) => {
    const key = `segments_${ticker}_${opts.period}_${opts.limit}`;
    await cachedFetch(key, "/financials/segmented-revenues", {
      ticker: ticker.toUpperCase(),
      period: opts.period,
      limit: opts.limit,
    });
  });

// ---------- Ratios / Metrics ----------

const ratios = program.command("ratios").description("Financial metrics and ratios");

ratios
  .command("snapshot <ticker>")
  .description("Current financial metrics snapshot")
  .action(async (ticker: string) => {
    const data = await apiFetch("/financial-metrics/snapshot", { ticker: ticker.toUpperCase() });
    output(data);
  });

ratios
  .command("history <ticker>")
  .description("Historical financial metrics")
  .option("--period <period>", "annual|quarterly|ttm", "annual")
  .option("--limit <n>", "Number of periods", "5")
  .action(async (ticker: string, opts) => {
    const key = `ratios_${ticker}_${opts.period}_${opts.limit}`;
    await cachedFetch(key, "/financial-metrics", {
      ticker: ticker.toUpperCase(),
      period: opts.period,
      limit: opts.limit,
    });
  });

// ---------- Estimates ----------

program
  .command("estimates <ticker>")
  .description("Analyst estimates (EPS, revenue)")
  .option("--period <period>", "annual|quarterly", "annual")
  .action(async (ticker: string, opts) => {
    const data = await apiFetch("/analyst-estimates", {
      ticker: ticker.toUpperCase(),
      period: opts.period,
    });
    output(data);
  });

// ---------- Earnings ----------

const earnings = program.command("earnings").description("Earnings data");

earnings
  .command("snapshot <ticker>")
  .description("Latest earnings snapshot")
  .action(async (ticker: string) => {
    const data = await apiFetch("/earnings", { ticker: ticker.toUpperCase() });
    output(data);
  });

earnings
  .command("press <ticker>")
  .description("Earnings press releases")
  .option("--limit <n>", "Number of releases", "3")
  .action(async (ticker: string, opts) => {
    const data = await apiFetch("/earnings/press-releases", {
      ticker: ticker.toUpperCase(),
      limit: opts.limit,
    });
    output(data);
  });

// ---------- Filings ----------

const filings = program.command("filings").description("SEC filings");

filings
  .command("list <ticker>")
  .description("List SEC filings")
  .option("--type <types...>", "Filing types (10-K, 10-Q, 8-K)")
  .option("--limit <n>", "Number of filings", "10")
  .action(async (ticker: string, opts) => {
    const params: Record<string, unknown> = {
      ticker: ticker.toUpperCase(),
      limit: opts.limit,
    };
    if (opts.type) params.filing_type = opts.type;
    const key = `filings_${ticker}_${opts.type?.join(",")}_${opts.limit}`;
    await cachedFetch(key, "/filings", params);
  });

filings
  .command("items <ticker>")
  .description("Get specific filing items/sections")
  .option("--type <type>", "Filing type (10-K, 10-Q, 8-K)", "10-K")
  .option("--year <year>", "Filing year")
  .option("--quarter <q>", "Quarter (for 10-Q)")
  .option("--accession <number>", "Accession number (for 8-K)")
  .option("--items <items...>", "Specific item numbers")
  .option("--include-exhibits", "Include exhibits (8-K only)")
  .action(async (ticker: string, opts) => {
    const params: Record<string, unknown> = {
      ticker: ticker.toUpperCase(),
      filing_type: opts.type,
    };
    if (opts.year) params.year = opts.year;
    if (opts.quarter) params.quarter = opts.quarter;
    if (opts.accession) params.accession_number = opts.accession;
    if (opts.items) params.item = opts.items;
    if (opts.includeExhibits) params.include_exhibits = "true";
    const key = `filings_items_${ticker}_${opts.type}_${opts.year}_${opts.quarter}`;
    await cachedFetch(key, "/filings/items", params);
  });

// ---------- Insider Trades ----------

program
  .command("insider <ticker>")
  .description("Insider trading activity")
  .option("--limit <n>", "Number of trades", "20")
  .option("--from <date>", "Filing date start (YYYY-MM-DD)")
  .option("--to <date>", "Filing date end (YYYY-MM-DD)")
  .action(async (ticker: string, opts) => {
    const params: Record<string, unknown> = {
      ticker: ticker.toUpperCase(),
      limit: opts.limit,
    };
    if (opts.from) params.filing_date_gte = opts.from;
    if (opts.to) params.filing_date_lte = opts.to;
    const data = await apiFetch("/insider-trades", params as Record<string, string>);
    output(data);
  });

// ---------- Institutional Ownership ----------

const institutional = program.command("institutional").description("Institutional ownership");

institutional
  .command("by-ticker <ticker>")
  .description("Institutional owners of a stock")
  .option("--limit <n>", "Number of results", "20")
  .action(async (ticker: string, opts) => {
    const data = await apiFetch("/institutional-ownership", {
      ticker: ticker.toUpperCase(),
      limit: opts.limit,
    });
    output(data);
  });

institutional
  .command("by-investor <investor>")
  .description("Holdings of an institutional investor")
  .option("--limit <n>", "Number of results", "20")
  .action(async (investor: string, opts) => {
    const data = await apiFetch("/institutional-ownership", {
      investor,
      limit: opts.limit,
    });
    output(data);
  });

// ---------- News ----------

program
  .command("news <ticker>")
  .description("Company news articles")
  .option("--limit <n>", "Number of articles", "10")
  .option("--from <date>", "Start date (YYYY-MM-DD)")
  .option("--to <date>", "End date (YYYY-MM-DD)")
  .action(async (ticker: string, opts) => {
    const data = await apiFetch("/news", {
      ticker: ticker.toUpperCase(),
      limit: opts.limit,
      start_date: opts.from,
      end_date: opts.to,
    });
    output(data);
  });

// ---------- Company ----------

program
  .command("company <ticker>")
  .description("Company facts (name, sector, market cap, employees)")
  .action(async (ticker: string) => {
    const data = await apiFetch("/company/facts", { ticker: ticker.toUpperCase() });
    output(data);
  });

// ---------- Screener ----------

program
  .command("screener")
  .description("Stock screener with filters")
  .requiredOption("--filters <json>", "JSON array of filters [{field, operator, value}]")
  .option("--limit <n>", "Number of results", "20")
  .action(async (opts) => {
    const filters = JSON.parse(opts.filters);
    const data = await apiPost("/financials/search/screener", {
      filters,
      limit: parseInt(opts.limit),
    });
    output(data);
  });

// ---------- Crypto ----------

const crypto = program.command("crypto").description("Cryptocurrency data");

crypto
  .command("snapshot <ticker>")
  .description("Real-time crypto price (e.g., BTC-USD)")
  .action(async (ticker: string) => {
    const data = await apiFetch("/crypto/prices/snapshot", { ticker: ticker.toUpperCase() });
    output(data);
  });

crypto
  .command("history <ticker>")
  .description("Historical crypto prices")
  .option("--from <date>", "Start date (YYYY-MM-DD)")
  .option("--to <date>", "End date (YYYY-MM-DD)")
  .option("--interval <interval>", "day|week|month|year", "day")
  .action(async (ticker: string, opts) => {
    const key = `crypto_${ticker}_${opts.from}_${opts.to}_${opts.interval}`;
    await cachedFetch(key, "/crypto/prices", {
      ticker: ticker.toUpperCase(),
      interval: opts.interval,
      start_date: opts.from,
      end_date: opts.to,
    });
  });

crypto
  .command("tickers")
  .description("List available crypto tickers")
  .action(async () => {
    const data = await apiFetch("/crypto/prices/tickers/");
    output(data);
  });

// ---------- Macro ----------

const macro = program.command("macro").description("Macroeconomic data");

macro
  .command("rates")
  .description("Current interest rates (all central banks)")
  .action(async () => {
    const data = await apiFetch("/macro/interest-rates/snapshot");
    output(data);
  });

macro
  .command("rates-history <bank>")
  .description("Historical interest rates for a central bank")
  .option("--from <date>", "Start date (YYYY-MM-DD)")
  .option("--to <date>", "End date (YYYY-MM-DD)")
  .action(async (bank: string, opts) => {
    const key = `rates_${bank}_${opts.from}_${opts.to}`;
    await cachedFetch(key, "/macro/interest-rates", {
      bank,
      start_date: opts.from,
      end_date: opts.to,
    });
  });

program.parse();
