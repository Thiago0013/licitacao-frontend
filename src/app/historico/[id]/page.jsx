'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { ArrowLeft, Calendar, FileText, AlertTriangle, CheckCircle } from 'lucide-react';
import { getAnalise } from '@/lib/api';
import { PageHeader, Card, Spinner, Alert, Badge } from '@/components/ui';

function formatDate(dateStr) {
  if (!dateStr) return '—';
  try {
    return new Intl.DateTimeFormat('pt-BR', {
      day: '2-digit', month: 'long', year: 'numeric',
      hour: '2-digit', minute: '2-digit',
    }).format(new Date(dateStr));
  } catch {
    return dateStr;
  }
}

export default function AnaliseDetailPage() {
  const { id } = useParams();
  const router = useRouter();
  const [analise, setAnalise] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    async function load() {
      try {
        const data = await getAnalise(id);
        setAnalise(data);
      } catch {
        setError('Análise não encontrada.');
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [id]);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Spinner size={28} />
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-2xl mx-auto">
        <Alert variant="error">{error}</Alert>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto">
      <button
        onClick={() => router.back()}
        className="inline-flex items-center gap-1.5 text-sm text-gray-500 hover:text-gray-900 mb-4"
      >
        <ArrowLeft size={15} />
        Voltar
      </button>

      <PageHeader
        title={analise.nomeArquivo || `Análise #${analise.id}`}
        description={`ID #${analise.id} · ${formatDate(analise.dataAnalise)}`}
      />

      {/* Meta */}
      <div className="flex flex-wrap gap-2 mb-6">
        {analise.pdfTceUtilizado && (
          <Badge variant="blue">Diário TCE: {analise.pdfTceUtilizado}</Badge>
        )}
        <Badge variant="green">Processado com IA</Badge>
      </div>

      {/* Resultado da defesa */}
      {analise.resultadoDefesa && (
        <Card className="mb-4">
          <div className="flex items-center gap-2 mb-3">
            <CheckCircle size={16} className="text-green-500" />
            <p className="text-sm font-semibold text-gray-800">Resultado da defesa</p>
          </div>
          <div className="bg-gray-50 rounded-lg p-4 max-h-96 overflow-y-auto scrollbar-thin">
            <pre className="text-xs text-gray-700 whitespace-pre-wrap font-sans leading-relaxed">
              {analise.resultadoDefesa}
            </pre>
          </div>
        </Card>
      )}

      {/* Pontos de risco */}
      {analise.pontosDeRisco && (
        <Card className="mb-4">
          <div className="flex items-center gap-2 mb-3">
            <AlertTriangle size={16} className="text-yellow-500" />
            <p className="text-sm font-semibold text-gray-800">Pontos de risco identificados</p>
          </div>
          <div className="bg-yellow-50 rounded-lg p-4 max-h-64 overflow-y-auto scrollbar-thin">
            <pre className="text-xs text-yellow-800 whitespace-pre-wrap font-sans leading-relaxed">
              {analise.pontosDeRisco}
            </pre>
          </div>
        </Card>
      )}

      {/* Info técnica */}
      <Card>
        <p className="text-xs font-semibold text-gray-700 uppercase tracking-wide mb-3">Informações técnicas</p>
        <dl className="space-y-2">
          {[
            { label: 'ID', value: `#${analise.id}` },
            { label: 'Arquivo de entrada', value: analise.nomeArquivo || '—' },
            { label: 'Diário TCE utilizado', value: analise.pdfTceUtilizado || '—' },
            { label: 'Data da análise', value: formatDate(analise.dataAnalise) },
          ].map(({ label, value }) => (
            <div key={label} className="flex items-start justify-between gap-4">
              <dt className="text-xs text-gray-500 flex-shrink-0">{label}</dt>
              <dd className="text-xs text-gray-800 font-medium text-right break-all">{value}</dd>
            </div>
          ))}
        </dl>
      </Card>
    </div>
  );
}
