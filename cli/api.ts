const BASE_URL = "https://api.financialdatasets.ai";

function getApiKey(): string {
  const key = process.env.FINANCIAL_DATASETS_API_KEY;
  if (!key) {
    console.error("Error: FINANCIAL_DATASETS_API_KEY environment variable is not set.");
    process.exit(1);
  }
  return key;
}

export interface ApiParams {
  [key: string]: string | number | boolean | string[] | undefined;
}

export async function apiFetch(path: string, params: ApiParams = {}): Promise<unknown> {
  const url = new URL(path, BASE_URL);

  for (const [key, value] of Object.entries(params)) {
    if (value === undefined) continue;
    if (Array.isArray(value)) {
      for (const v of value) url.searchParams.append(key, v);
    } else {
      url.searchParams.set(key, String(value));
    }
  }

  const res = await fetch(url.toString(), {
    headers: { "X-API-KEY": getApiKey() },
  });

  if (!res.ok) {
    const body = await res.text();
    console.error(`API error ${res.status}: ${body}`);
    process.exit(1);
  }

  return res.json();
}

export async function apiPost(path: string, body: unknown): Promise<unknown> {
  const url = new URL(path, BASE_URL);

  const res = await fetch(url.toString(), {
    method: "POST",
    headers: {
      "X-API-KEY": getApiKey(),
      "Content-Type": "application/json",
    },
    body: JSON.stringify(body),
  });

  if (!res.ok) {
    const text = await res.text();
    console.error(`API error ${res.status}: ${text}`);
    process.exit(1);
  }

  return res.json();
}
