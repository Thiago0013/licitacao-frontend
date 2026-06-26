'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { FileText, ChevronRight, Calendar, Search } from 'lucide-react';
import { getHistorico } from '@/lib/api';
import { PageHeader, Empty, Spinner, Alert, Badge } from '@/components/ui';

function formatDate(dateStr) {
  if (!dateStr) return '—';
  try {
    return new Intl.DateTimeFormat('pt-BR', {
      day: '2-digit', month: '2-digit', year: 'numeric',
      hour: '2-digit', minute: '2-digit',
    }).format(new Date(dateStr));
  } catch {
    return dateStr;
  }
}

export default function HistoricoPage() {
  const [historico, setHistorico] = useState([]);
  const [filtered, setFiltered] = useState([]);
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    async function load() {
      try {
        const data = await getHistorico();
        // Mais recentes primeiro
        const sorted = [...data].sort((a, b) =>
          new Date(b.dataAnalise) - new Date(a.dataAnalise)
        );
        setHistorico(sorted);
        setFiltered(sorted);
      } catch {
        setError('Não foi possível carregar o histórico.');
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  useEffect(() => {
    const q = query.toLowerCase();
    setFiltered(
      q
        ? historico.filter((a) =>
            a.nomeArquivo?.toLowerCase().includes(q) ||
            a.pdfTceUtilizado?.toLowerCase().includes(q)
          )
        : historico
    );
  }, [query, historico]);

  return (
    <div className="max-w-4xl mx-auto">
      <PageHeader
        title="Histórico de análises"
        description="Todas as defesas geradas pelo sistema"
      />

      {error && (
        <div className="mb-4">
          <Alert variant="error">{error}</Alert>
        </div>
      )}

      <div className="mb-4 relative">
        <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
        <input
          type="text"
          placeholder="Buscar por nome do arquivo..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="w-full pl-9 pr-4 py-2 text-sm border border-gray-200 rounded-lg bg-white text-gray-900 placeholder:text-gray-400 outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-400"
        />
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-20">
          <Spinner size={28} />
        </div>
      ) : filtered.length === 0 ? (
        <Empty
          title="Nenhuma análise encontrada"
          description="As defesas geradas pelo sistema aparecerão aqui."
        />
      ) : (
        <div className="space-y-2">
          {filtered.map((analise) => (
            <Link key={analise.id} href={`/historico/${analise.id}`}>
              <div className="bg-white border border-gray-100 rounded-xl px-4 py-3.5 flex items-center gap-4 hover:border-gray-200 hover:shadow-sm transition-all cursor-pointer">
                <div className="w-9 h-9 rounded-lg bg-brand-50 flex items-center justify-center flex-shrink-0">
                  <FileText size={17} className="text-brand-600" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-900 truncate">
                    {analise.nomeArquivo || `Análise #${analise.id}`}
                  </p>
                  <div className="flex items-center gap-3 mt-0.5">
                    <span className="flex items-center gap-1 text-xs text-gray-400">
                      <Calendar size={11} />
                      {formatDate(analise.dataAnalise)}
                    </span>
                    {analise.pdfTceUtilizado && (
                      <Badge variant="blue">TCE: {analise.pdfTceUtilizado}</Badge>
                    )}
                  </div>
                </div>
                <ChevronRight size={16} className="text-gray-300 flex-shrink-0" />
              </div>
            </Link>
          ))}
        </div>
      )}

      {!loading && filtered.length > 0 && (
        <p className="text-xs text-gray-400 mt-4 text-right">
          {filtered.length} {filtered.length === 1 ? 'análise' : 'análises'}
        </p>
      )}
    </div>
  );
}
