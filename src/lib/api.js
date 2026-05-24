// O browser chama /api/... via HTTPS na Vercel.
// O Next.js (servidor) repassa para o backend HTTP internamente — sem mixed content.
// Ver next.config.js → rewrites

async function request(path, options = {}) {
  const url = `/api${path}`;

  // Não setar Content-Type quando for FormData —
  // o browser precisa colocar o boundary automaticamente
  const isFormData = options.body instanceof FormData;
  const headers = isFormData
    ? { ...(options.headers || {}) }
    : { 'Content-Type': 'application/json', ...(options.headers || {}) };

  const res = await fetch(url, { ...options, headers });

  if (!res.ok) {
    const text = await res.text().catch(() => `Erro ${res.status}`);
    throw new Error(text || `Erro ${res.status}`);
  }

  return res;
}

async function json(path, options = {}) {
  const res = await request(path, options);
  return res.json();
}

// ─── Leis ────────────────────────────────────────────────────────────────────

export async function getLeis() {
  return json('/leis');
}

export async function getLei(id) {
  return json(`/leis/${id}`);
}

export async function createLei(titulo, referencia, conteudo) {
  const params = new URLSearchParams({ titulo, referencia, conteudo });
  return json(`/leis?${params}`, { method: 'POST' });
}

export async function updateLei(id, titulo, referencia, conteudo) {
  const params = new URLSearchParams({ titulo, referencia, conteudo });
  return json(`/leis/${id}?${params}`, { method: 'PUT' });
}

export async function deleteLei(id) {
  await request(`/leis/${id}`, { method: 'DELETE' });
}

// ─── Defesa ──────────────────────────────────────────────────────────────────

export async function gerarDefesa(file) {
  const formData = new FormData();
  formData.append('declaracaoCliente', file);
  const res = await request('/defesa', { method: 'POST', body: formData });
  return res.blob();
}

// ─── Histórico ───────────────────────────────────────────────────────────────

export async function getHistorico() {
  return json('/historico');
}

export async function getAnalise(id) {
  return json(`/historico/${id}`);
}

// ─── TCE ─────────────────────────────────────────────────────────────────────

export async function baixarTce() {
  return json('/tce/baixar', { method: 'POST' });
}

// ─── Health ──────────────────────────────────────────────────────────────────

export async function getHealth() {
  return json('/health');
}
