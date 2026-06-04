const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

async function parseError(res: Response) {
  const body = await res.json().catch(() => ({}));
  const msg = Array.isArray(body.message)
    ? body.message.join(', ')
    : body.message;
  return msg || `Erro ${res.status}`;
}

export async function apiLogin(email: string, senha: string) {
  const res = await fetch(`${API_URL}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, senha }),
  });
  if (!res.ok) throw new Error(await parseError(res));
  return res.json();
}

export async function apiGet<T = unknown>(path: string, token: string): Promise<T> {
  const res = await fetch(`${API_URL}${path}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!res.ok) throw new Error(await parseError(res));
  return res.json();
}

export async function apiPost<T = unknown>(
  path: string,
  token: string,
  body: unknown,
): Promise<T> {
  const res = await fetch(`${API_URL}${path}`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(body),
  });
  if (!res.ok) throw new Error(await parseError(res));
  return res.json();
}

export async function apiUploadFotos(
  chamadoId: string,
  token: string,
  files: File[],
): Promise<unknown> {
  const form = new FormData();
  files.forEach((f) => form.append('fotos', f, f.name));

  const res = await fetch(`${API_URL}/chamados/${chamadoId}/fotos`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}` },
    body: form,
  });
  if (!res.ok) throw new Error(await parseError(res));
  return res.json();
}
