export type Row = Record<string, any>;

export async function api<T = any>(url: string, method = "GET", body?: unknown): Promise<T> {
  const res = await fetch(url, {
    method, headers: { "Content-Type": "application/json" },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || `Request failed (${res.status})`);
  return data;
}

export const list = (resource: string, query: Record<string, string> = {}) =>
  api<Row[]>(`/api/list/${resource}?${new URLSearchParams(query)}`);
