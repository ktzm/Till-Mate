const API = "https://api.loyverse.com/v1.0";

export async function loyverse<T = any>(path: string, init: RequestInit = {}): Promise<T> {
  const res = await fetch(API + path, {
    ...init,
    headers: { Authorization: `Bearer ${process.env.LOYVERSE_TOKEN}`, "Content-Type": "application/json" },
  });
  const data: any = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.errors?.[0]?.details || `Loyverse error ${res.status}`);
  return data;
}

export const post = (path: string, body: unknown) => loyverse(path, { method: "POST", body: JSON.stringify(body) });

// Loyverse pages its lists; follow the cursor to get every row.
export async function all(resource: string, query: Record<string, string> = {}, key = resource): Promise<any[]> {
  let rows: any[] = [];
  let cursor: string | undefined;
  do {
    const params = new URLSearchParams({ limit: "250", ...query, ...(cursor ? { cursor } : {}) });
    const page = await loyverse(`/${resource}?${params}`);
    rows = rows.concat(page[key]);
    cursor = page.cursor;
  } while (cursor);
  return rows;
}
