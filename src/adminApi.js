// Small fetch helper for Super Admin screens (sends the admin key, turns errors into readable messages).
export async function adminApi(apiBase, adminKey, path, opts = {}) {
  const res = await fetch(`${apiBase}${path}`, { ...opts, headers: { "X-Admin-Key": adminKey, ...(opts.headers || {}) } });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const d = data.detail;
    throw new Error(Array.isArray(d) ? d.map((x) => x.msg).join(", ") : d || `Request failed (${res.status})`);
  }
  return data;
}
