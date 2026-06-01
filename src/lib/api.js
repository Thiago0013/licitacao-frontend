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

/**
 * Upload inicial do PDF — retorna JSON com id, resultadoDefesa, leisUtilizadas, diariosUtilizados
 */
export async function criarDefesa(file) {
  const formData = new FormData();
  formData.append('declaracaoCliente', file);
  return json('/defesa', { method: 'POST', body: formData });
}

/**
 * Envia uma instrução de refinamento para o chat de uma análise existente
 */
export async function enviarMensagemChat(analiseId, instrucao) {
  return json(`/defesa/${analiseId}/chat`, {
    method: 'POST',
    body: JSON.stringify({ instrucao }),
  });
}

/**
 * Baixa o PDF final da defesa atual
 */
export async function baixarPdfDefesa(analiseId, nomeArquivo) {
  const res = await request(`/defesa/${analiseId}/pdf`);
  const blob = await res.blob();
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `defesa_${nomeArquivo || analiseId}.pdf`;
  a.click();
  URL.revokeObjectURL(url);
}

/**
 * Busca o estado atual de uma análise (usado no histórico)
 */
export async function getAnalise(id) {
  return json(`/defesa/${id}`);
}

// ─── Histórico ───────────────────────────────────────────────────────────────

export async function getHistorico() {
  return json('/historico');
}

// ─── TCE ─────────────────────────────────────────────────────────────────────

export async function baixarTce() {
  return json('/tce/baixar', { method: 'POST' });
}

// ─── Health ──────────────────────────────────────────────────────────────────

export async function getHealth() {
  return json('/health');
}
