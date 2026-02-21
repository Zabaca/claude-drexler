import { existsSync, mkdirSync, readFileSync, writeFileSync } from "fs";
import { join } from "path";

const CACHE_DIR = join(import.meta.dir, "..", ".drexler", "cache");

function ensureDir() {
  if (!existsSync(CACHE_DIR)) mkdirSync(CACHE_DIR, { recursive: true });
}

function keyToPath(key: string): string {
  return join(CACHE_DIR, key.replace(/[^a-zA-Z0-9_-]/g, "_") + ".json");
}

export function getCached(key: string): unknown | null {
  const path = keyToPath(key);
  if (!existsSync(path)) return null;
  return JSON.parse(readFileSync(path, "utf-8"));
}

export function setCache(key: string, data: unknown): void {
  ensureDir();
  writeFileSync(keyToPath(key), JSON.stringify(data));
}

/**
 * Cacheable categories: historical prices (closed date windows), SEC filings, financials for past periods.
 * NOT cached: snapshots, current prices, news (time-sensitive).
 */
export function isCacheable(command: string): boolean {
  const neverCache = ["snapshot", "news", "screener", "search"];
  return !neverCache.some((nc) => command.includes(nc));
}
