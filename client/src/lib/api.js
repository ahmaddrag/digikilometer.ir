export async function api(path, options = {}) {
  const { method = 'GET', body, headers, ...rest } = options;
  const res = await fetch(`/api${path}`, {
    method,
    credentials: 'include',
    headers: { 'Content-Type': 'application/json', ...(headers || {}) },
    body: body !== undefined ? JSON.stringify(body) : undefined,
    ...rest,
  });

  let data = null;
  try {
    data = await res.json();
  } catch {
    data = null;
  }

  if (!res.ok) {
    const error = new Error(data?.error || 'خطایی رخ داد. لطفاً دوباره تلاش کنید.');
    error.status = res.status;
    error.data = data;
    throw error;
  }
  return data;
}
