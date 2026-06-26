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

export async function createLei(titulo, referencia, conteudo, municipio, tipoEsfera) {
  const params = new URLSearchParams({ titulo, referencia, conteudo });
  if (municipio)   params.set('municipio',   municipio);
  if (tipoEsfera)  params.set('tipoEsfera',  tipoEsfera);
  return json(`/leis?${params}`, { method: 'POST' });
}

export async function updateLei(id, titulo, referencia, conteudo, municipio, tipoEsfera) {
  const params = new URLSearchParams({ titulo, referencia, conteudo });
  if (municipio)   params.set('municipio',   municipio);
  if (tipoEsfera)  params.set('tipoEsfera',  tipoEsfera);
  return json(`/leis/${id}?${params}`, { method: 'PUT' });
}

// ─── Parecer Jurídico ─────────────────────────────────────────────────────────

export async function gerarParecer(pergunta, municipio) {
  const params = new URLSearchParams({ pergunta });
  if (municipio) params.set('municipio', municipio);
  return json(`/parecer?${params}`, { method: 'POST' });
}

export async function getPareceres() {
  return json('/parecer');
}

export async function getParecer(id) {
  return json(`/parecer/${id}`);
}

export async function baixarPdfParecer(id) {
  const res = await request(`/parecer/${id}/pdf`);
  const blob = await res.blob();
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `parecer_juridico_${id}.pdf`;
  a.click();
  URL.revokeObjectURL(url);
}

export async function deleteLei(id) {
  await request(`/leis/${id}`, { method: 'DELETE' });
}

// ─── Defesa ──────────────────────────────────────────────────────────────────

/**
 * Upload inicial do PDF — retorna JSON com id, resultadoDefesa, leisUtilizadas, diariosUtilizados
 * Timeout de 5 minutos pois a IA pode demorar para processar documentos grandes.
 */
export async function criarDefesa(file) {
  const formData = new FormData();
  formData.append('declaracaoCliente', file);

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 300000); // 5 min

  try {
    const res = await fetch('/api/defesa', {
      method: 'POST',
      body: formData,
      signal: controller.signal,
    });

    if (!res.ok) {
      const text = await res.text().catch(() => `Erro ${res.status}`);
      throw new Error(text || `Erro ${res.status}`);
    }

    return res.json();
  } catch (err) {
    if (err.name === 'AbortError') {
      throw new Error('TIMEOUT');
    }
    throw err;
  } finally {
    clearTimeout(timeoutId);
  }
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
