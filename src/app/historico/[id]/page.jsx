'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import {
  ArrowLeft, Calendar, FileText, CheckCircle,
  BookOpen, MessageSquare, Bot, User, Download
} from 'lucide-react';
import { getAnalise, baixarPdfDefesa } from '@/lib/api';
import { PageHeader, Card, Spinner, Alert, Badge, Button } from '@/components/ui';

function formatDate(dateStr) {
  if (!dateStr) return '—';
  try {
    return new Intl.DateTimeFormat('pt-BR', {
      day: '2-digit', month: 'long', year: 'numeric',
      hour: '2-digit', minute: '2-digit',
    }).format(new Date(dateStr));
  } catch { return dateStr; }
}

function MensagemItem({ msg }) {
  const isUser = msg.role === 'USER' || msg.role === 'user';
  return (
    <div className={`flex gap-2.5 ${isUser ? 'flex-row-reverse' : 'flex-row'}`}>
      <div className={`w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5 ${
        isUser ? 'bg-brand-600' : 'bg-gray-100'
      }`}>
        {isUser ? <User size={11} className="text-white" /> : <Bot size={11} className="text-brand-600" />}
      </div>
      <div className={`max-w-[80%] rounded-xl px-3 py-2 ${
        isUser
          ? 'bg-brand-600 text-white rounded-tr-sm'
          : 'bg-gray-50 border border-gray-100 text-gray-800 rounded-tl-sm'
      }`}>
        <p className="text-xs whitespace-pre-wrap leading-relaxed">{msg.conteudo}</p>
        {msg.timestamp && (
          <p className={`text-[9px] mt-1 ${isUser ? 'text-brand-200 text-right' : 'text-gray-400'}`}>
            {formatDate(msg.timestamp)}
          </p>
        )}
      </div>
    </div>
  );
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

  if (loading) return (
    <div className="flex items-center justify-center py-20"><Spinner size={28} /></div>
  );

  if (error) return (
    <div className="max-w-2xl mx-auto"><Alert variant="error">{error}</Alert></div>
  );

  return (
    <div className="max-w-3xl mx-auto">
      <button
        onClick={() => router.back()}
        className="inline-flex items-center gap-1.5 text-sm text-gray-500 hover:text-gray-900 mb-4"
      >
        <ArrowLeft size={15} />
        Voltar
      </button>

      <div className="flex items-start justify-between gap-4 mb-6">
        <div>
          <h1 className="text-lg font-semibold text-gray-900">
            {analise.nomeArquivo || `Análise #${analise.id}`}
          </h1>
          <p className="text-sm text-gray-500 mt-0.5">
            ID #{analise.id} · {formatDate(analise.dataAnalise)}
          </p>
        </div>
        <Button
          variant="secondary"
          onClick={() => baixarPdfDefesa(analise.id, analise.nomeArquivo)}
        >
          <Download size={14} />
          Baixar PDF
        </Button>
      </div>

      {/* Badges */}
      <div className="flex flex-wrap gap-2 mb-4">
        {analise.pdfTceUtilizado && (
          <Badge variant="blue">
            <Calendar size={10} className="mr-1" />
            Diário TCE: {analise.pdfTceUtilizado}
          </Badge>
        )}
        <Badge variant="green">Processado com IA</Badge>
        {analise.conversa?.length > 0 && (
          <Badge variant="gray">
            <MessageSquare size={10} className="mr-1" />
            {analise.conversa.length} mensagens no chat
          </Badge>
        )}
      </div>

      {/* Resultado */}
      {analise.resultadoDefesa && (
        <Card className="mb-4">
          <div className="flex items-center gap-2 mb-3">
            <CheckCircle size={15} className="text-green-500" />
            <p className="text-sm font-semibold text-gray-800">Defesa Final</p>
          </div>
          <div className="bg-gray-50 rounded-lg p-4 max-h-80 overflow-y-auto scrollbar-thin">
            <pre className="text-xs text-gray-700 whitespace-pre-wrap font-sans leading-relaxed">
              {analise.resultadoDefesa}
            </pre>
          </div>
        </Card>
      )}

      {/* Leis utilizadas */}
      {analise.leisUtilizadas?.length > 0 && (
        <Card className="mb-4">
          <div className="flex items-center gap-2 mb-3">
            <BookOpen size={15} className="text-brand-600" />
            <p className="text-sm font-semibold text-gray-800">Leis Aplicadas</p>
          </div>
          <ul className="space-y-2">
            {analise.leisUtilizadas.map((lei, i) => {
              const [titulo, ref] = lei.split('|');
              return (
                <li key={i} className="flex items-start gap-2">
                  <span className="w-4 h-4 rounded-full bg-brand-50 text-brand-700 flex items-center justify-center text-[9px] font-bold flex-shrink-0 mt-0.5">
                    {i + 1}
                  </span>
                  <div>
                    <p className="text-xs text-gray-800 font-medium">{titulo || lei}</p>
                    {ref && <p className="text-[10px] text-gray-400 mt-0.5">{ref}</p>}
                  </div>
                </li>
              );
            })}
          </ul>
        </Card>
      )}

      {/* Diários utilizados */}
      {analise.diariosUtilizados?.length > 0 && (
        <Card className="mb-4">
          <div className="flex items-center gap-2 mb-3">
            <Calendar size={15} className="text-blue-500" />
            <p className="text-sm font-semibold text-gray-800">Diários TCE Consultados</p>
          </div>
          <ul className="flex flex-wrap gap-2">
            {analise.diariosUtilizados.map((d, i) => (
              <li key={i}>
                <Badge variant="blue">{d}</Badge>
              </li>
            ))}
          </ul>
        </Card>
      )}

      {/* Histórico de chat */}
      {analise.conversa?.length > 0 && (
        <Card className="mb-4">
          <div className="flex items-center gap-2 mb-4">
            <MessageSquare size={15} className="text-gray-500" />
            <p className="text-sm font-semibold text-gray-800">Histórico do Chat de Refinamento</p>
          </div>
          <div className="space-y-3 max-h-80 overflow-y-auto scrollbar-thin pr-1">
            {analise.conversa.map((msg, i) => (
              <MensagemItem key={msg.id ?? i} msg={msg} />
            ))}
          </div>
        </Card>
      )}

      {/* Info técnica */}
      <Card>
        <p className="text-xs font-semibold text-gray-700 uppercase tracking-wide mb-3">Informações técnicas</p>
        <dl className="space-y-2">
          {[
            { label: 'ID',                    value: `#${analise.id}` },
            { label: 'Arquivo de entrada',    value: analise.nomeArquivo || '—' },
            { label: 'Diário TCE utilizado',  value: analise.pdfTceUtilizado || '—' },
            { label: 'Data da análise',        value: formatDate(analise.dataAnalise) },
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
