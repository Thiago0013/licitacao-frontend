'use client';

import { useState } from 'react';
import { RefreshCw, CheckCircle, AlertCircle, Newspaper, Info } from 'lucide-react';
import { baixarTce } from '@/lib/api';
import { PageHeader, Button, Alert, Card } from '@/components/ui';

export default function TcePage() {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);

  async function handleBaixar() {
    if (!confirm('Deseja forçar o download e fatiamento do Diário Oficial do TCE de hoje?')) return;
    setLoading(true);
    setResult(null);
    setError(null);
    try {
      const data = await baixarTce();
      setResult(data);
    } catch (e) {
      setError(e.message || 'Erro ao processar o diário. Verifique os logs do servidor.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="max-w-2xl mx-auto">
      <PageHeader
        title="Diário Oficial TCE"
        description="Download e fatiamento manual do Diário Oficial do TCE"
      />

      {error && (
        <div className="mb-4">
          <Alert variant="error">{error}</Alert>
        </div>
      )}

      {result && (
        <div className="mb-4">
          <Alert variant="success">
            <p className="font-medium">{result.mensagem}</p>
            {result.status && <p className="text-xs mt-1 opacity-80">{result.status}</p>}
          </Alert>
        </div>
      )}

      {/* Card principal */}
      <Card className="mb-4">
        <div className="flex items-start gap-4">
          <div className="w-10 h-10 rounded-xl bg-yellow-50 flex items-center justify-center flex-shrink-0">
            <Newspaper size={20} className="text-yellow-600" />
          </div>
          <div className="flex-1">
            <p className="text-sm font-semibold text-gray-900">Download manual do diário</p>
            <p className="text-xs text-gray-500 mt-1 leading-relaxed">
              Este processo baixa o Diário Oficial do TCE do dia atual, extrai o texto em PDF,
              fatia em chunks e indexa os embeddings no banco vetorial para uso nas análises de defesa.
            </p>
            <div className="mt-4">
              <Button onClick={handleBaixar} loading={loading}>
                <RefreshCw size={16} />
                {loading ? 'Processando...' : 'Baixar diário de hoje'}
              </Button>
            </div>
          </div>
        </div>
      </Card>

      {/* Info */}
      <Card>
        <div className="flex items-start gap-2 mb-3">
          <Info size={15} className="text-gray-400 mt-0.5" />
          <p className="text-xs font-semibold text-gray-700 uppercase tracking-wide">Informações</p>
        </div>
        <ul className="space-y-2.5">
          {[
            'O sistema possui um agendador automático que executa diariamente.',
            'Use este botão apenas para forçar a atualização fora do horário programado.',
            'Acompanhe o progresso nos logs do console do servidor.',
            'Os chunks indexados ficam disponíveis imediatamente para novas análises.',
          ].map((info, i) => (
            <li key={i} className="flex items-start gap-2 text-xs text-gray-500">
              <span className="w-1 h-1 rounded-full bg-gray-300 mt-1.5 flex-shrink-0" />
              {info}
            </li>
          ))}
        </ul>
      </Card>
    </div>
  );
}
