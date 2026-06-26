'use client';

import { useState } from 'react';
import { Scale, Download, ChevronDown, ChevronUp, BookOpen, Loader2, AlertTriangle } from 'lucide-react';
import { gerarParecer, baixarPdfParecer } from '@/lib/api';
import { PageHeader, Button, Alert, Card, Badge, Spinner } from '@/components/ui';

function fmt(dt) {
  if (!dt) return '—';
  try {
    return new Intl.DateTimeFormat('pt-BR', {
      day: '2-digit', month: '2-digit', year: 'numeric',
      hour: '2-digit', minute: '2-digit',
    }).format(new Date(dt));
  } catch { return dt; }
}

const EXEMPLOS = [
  'O município pode contratar serviço de limpeza sem licitação por R$ 45.000?',
  'Houve enchente e precisamos contratar empresa com urgência. Como fazer dispensa por emergência?',
  'É legal prorrogar contrato de merenda escolar por mais 12 meses sem novo processo licitatório?',
  'Qual o procedimento para contratação direta de empresa especializada em TI no valor de R$ 80.000?',
];

export default function ParecerPage() {
  const [pergunta, setPergunta] = useState('');
  const [municipio, setMunicipio] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [parecer, setParecer] = useState(null);
  const [expandido, setExpandido] = useState(true);
  const [baixando, setBaixando] = useState(false);

  async function handleGerar() {
    if (!pergunta.trim()) return;
    setLoading(true);
    setError(null);
    setParecer(null);
    try {
      const data = await gerarParecer(pergunta, municipio);
      setParecer(data);
    } catch {
      setError('Erro ao gerar o parecer. Verifique sua conexão e tente novamente.');
    } finally {
      setLoading(false);
    }
  }

  async function handleBaixarPdf() {
    if (!parecer?.id) return;
    setBaixando(true);
    try {
      await baixarPdfParecer(parecer.id);
    } catch {
      alert('Erro ao baixar o PDF.');
    } finally {
      setBaixando(false);
    }
  }

  function usarExemplo(ex) {
    setPergunta(ex);
    setParecer(null);
    setError(null);
  }

  return (
    <div className="max-w-3xl mx-auto">
      <PageHeader
        title="Parecer Jurídico"
        description="Descreva a situação e receba uma análise jurídica consultiva fundamentada em lei"
      />

      {/* Formulário */}
      <Card className="mb-4">
        <div className="space-y-4">
          <div>
            <label className="text-xs font-medium text-gray-700 block mb-1">
              Situação ou dúvida jurídica *
            </label>
            <textarea
              rows={4}
              value={pergunta}
              onChange={e => setPergunta(e.target.value)}
              placeholder="Descreva a situação com detalhes: valores, tipo de contratação, contexto do município..."
              className="w-full resize-none text-sm border border-gray-200 rounded-lg px-3 py-2.5 bg-white text-gray-900 placeholder:text-gray-400 outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-400"
            />
          </div>

          <div>
            <label className="text-xs font-medium text-gray-700 block mb-1">
              Município <span className="text-gray-400 font-normal">(opcional — filtra leis municipais)</span>
            </label>
            <input
              type="text"
              value={municipio}
              onChange={e => setMunicipio(e.target.value)}
              placeholder="Ex.: Icó, Fortaleza, Crato..."
              className="w-full text-sm border border-gray-200 rounded-lg px-3 py-2 bg-white text-gray-900 placeholder:text-gray-400 outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-400"
            />
          </div>

          <div className="flex items-center gap-3 pt-1">
            <button
              onClick={handleGerar}
              disabled={!pergunta.trim() || loading}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-semibold transition-all disabled:opacity-40 disabled:cursor-not-allowed bg-green-500 hover:bg-green-600 text-white shadow-sm"
            >
              {loading
                ? <Loader2 size={15} className="animate-spin" />
                : <Scale size={15} />
              }
              {loading ? 'Gerando parecer...' : 'Gerar Parecer Jurídico'}
            </button>
            {parecer && (
              <button
                onClick={handleBaixarPdf}
                disabled={baixando}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium border border-gray-200 bg-white text-gray-700 hover:bg-gray-50 transition-colors disabled:opacity-50"
              >
                {baixando ? <Spinner size={14} /> : <Download size={14} />}
                Baixar PDF
              </button>
            )}
          </div>
        </div>
      </Card>

      {/* Exemplos */}
      {!parecer && !loading && (
        <div className="mb-4">
          <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">Exemplos de perguntas</p>
          <div className="space-y-1.5">
            {EXEMPLOS.map((ex, i) => (
              <button
                key={i}
                onClick={() => usarExemplo(ex)}
                className="w-full text-left text-sm text-gray-600 bg-white border border-gray-100 hover:border-brand-200 hover:text-brand-700 rounded-lg px-4 py-2.5 transition-colors"
              >
                {ex}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Erro */}
      {error && (
        <div className="mb-4">
          <Alert variant="error">{error}</Alert>
        </div>
      )}

      {/* Loading */}
      {loading && (
        <Card>
          <div className="flex flex-col items-center justify-center py-16 gap-4">
            <Spinner size={32} />
            <div className="text-center">
              <p className="text-sm font-medium text-gray-700">Analisando a situação...</p>
              <p className="text-xs text-gray-400 mt-1">
                A IA está consultando a base de leis e elaborando o parecer jurídico.
              </p>
            </div>
          </div>
        </Card>
      )}

      {/* Resultado */}
      {parecer && !loading && (
        <div className="space-y-3">
          {/* Cabeçalho do parecer */}
          <div className="flex items-start justify-between gap-4">
            <div>
              <div className="flex items-center gap-2">
                <Scale size={15} className="text-green-600" />
                <span className="text-sm font-semibold text-gray-800">Parecer #{parecer.id}</span>
                <Badge variant="green">Gerado</Badge>
              </div>
              <p className="text-xs text-gray-400 mt-0.5">
                {fmt(parecer.geradoEm)}
                {municipio && ` · ${municipio}`}
              </p>
            </div>
          </div>

          {/* Texto do parecer */}
          <Card>
            <button
              onClick={() => setExpandido(v => !v)}
              className="w-full flex items-center justify-between mb-3 text-left"
            >
              <span className="text-sm font-semibold text-gray-800">Texto do Parecer</span>
              {expandido
                ? <ChevronUp size={14} className="text-gray-400" />
                : <ChevronDown size={14} className="text-gray-400" />
              }
            </button>
            {expandido && (
              <div className="bg-gray-50 rounded-lg p-4 max-h-[520px] overflow-y-auto">
                <pre className="text-xs text-gray-700 whitespace-pre-wrap font-sans leading-relaxed">
                  {parecer.textoParecer}
                </pre>
              </div>
            )}
          </Card>

          {/* Leis utilizadas */}
          {parecer.leisUtilizadas?.length > 0 && (
            <Card>
              <p className="flex items-center gap-1.5 text-xs font-semibold text-gray-500 uppercase tracking-wide mb-3">
                <BookOpen size={12} /> Base legal consultada
              </p>
              <ul className="space-y-1.5">
                {parecer.leisUtilizadas.map((lei, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <span className="mt-0.5 w-4 h-4 rounded-full bg-green-50 text-green-700 flex items-center justify-center text-[9px] font-bold flex-shrink-0">
                      {i + 1}
                    </span>
                    <p className="text-xs text-gray-700 leading-tight">{lei}</p>
                  </li>
                ))}
              </ul>
            </Card>
          )}

          {/* Novo parecer */}
          <button
            onClick={() => { setParecer(null); setPergunta(''); setMunicipio(''); }}
            className="text-xs text-gray-400 hover:text-gray-700 transition-colors mt-2"
          >
            ← Fazer nova consulta
          </button>
        </div>
      )}
    </div>
  );
}
