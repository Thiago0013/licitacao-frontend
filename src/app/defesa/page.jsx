'use client';

import Link from 'next/link';
import { useState, useRef, useEffect, useCallback } from 'react';
import {
  Upload, FileText, Download, X, Send, Zap,
  Scale, BookOpen, Calendar, ChevronDown, ChevronUp,
  RotateCcw, Sparkles, AlertTriangle, FileSearch,
  MessageSquare, Bot, User, Loader2
} from 'lucide-react';
import { criarDefesa, enviarMensagemChat, baixarPdfDefesa } from '@/lib/api';
import { PageHeader, Button, Alert, Card, Badge, Spinner } from '@/components/ui';

// ─── Botões de ação rápida ────────────────────────────────────────────────────

const ACOES_RAPIDAS = [
  {
    label: 'Deixar mais jurídico',
    instrucao: 'Reescreva a defesa com linguagem ainda mais jurídica e técnica: cite artigos, incisos e alíneas de lei com precisão, use terminologia processual e administrativa formal, e reforce a fundamentação doutrinária.',
    icon: Scale,
    color: 'green',
    destaque: true,
  },
  {
    label: 'Transformar em ofício',
    instrucao: 'Transforme este documento em um ofício curto e formal, direto ao ponto.',
    icon: FileText,
    color: 'blue',
  },
  {
    label: 'Atenuar a multa',
    instrucao: 'O município errou, mas de boa-fé. Foque em argumentos para atenuar a multa e reduzir a penalidade.',
    icon: Scale,
    color: 'yellow',
  },
  {
    label: 'Aprofundar pesquisa',
    instrucao: 'Aprofunde a pesquisa jurídica, buscando mais decisões do TCE/TCU e jurisprudências relacionadas ao caso.',
    icon: FileSearch,
    color: 'purple',
  },
  {
    label: 'Resumir pontos principais',
    instrucao: 'Resuma os pontos principais da defesa em tópicos objetivos para apresentação ao cliente.',
    icon: Zap,
    color: 'green',
  },
  {
    label: 'Tom mais técnico',
    instrucao: 'Reescreva a defesa com tom mais técnico e jurídico, citando legislação específica de forma mais detalhada.',
    icon: BookOpen,
    color: 'blue',
  },
  {
    label: 'Simples e objetivo',
    instrucao: 'Reescreva a defesa de forma mais simples e objetiva, acessível para o cliente leigo entender.',
    icon: MessageSquare,
    color: 'green',
  },
];

const COLOR_MAP = {
  blue:   { btn: 'bg-blue-50 hover:bg-blue-100 text-blue-700 border-blue-200',   icon: 'text-blue-500'   },
  yellow: { btn: 'bg-yellow-50 hover:bg-yellow-100 text-yellow-700 border-yellow-200', icon: 'text-yellow-500' },
  purple: { btn: 'bg-purple-50 hover:bg-purple-100 text-purple-700 border-purple-200', icon: 'text-purple-500' },
  green:  { btn: 'bg-green-50 hover:bg-green-100 text-green-700 border-green-200',  icon: 'text-green-500'  },
};

// ─── Formata data ISO ─────────────────────────────────────────────────────────

function fmt(dt) {
  if (!dt) return '—';
  try {
    return new Intl.DateTimeFormat('pt-BR', {
      day: '2-digit', month: '2-digit', year: 'numeric',
      hour: '2-digit', minute: '2-digit',
    }).format(new Date(dt));
  } catch { return dt; }
}

// ─── Painel de Metadados (leis + diários) ────────────────────────────────────

function MetadadosPanel({ leisUtilizadas = [], diariosUtilizados = [] }) {
  const [open, setOpen] = useState(false);
  const total = leisUtilizadas.length + diariosUtilizados.length;
  if (total === 0) return null;

  return (
    <div className="border border-gray-100 rounded-xl overflow-hidden">
      <button
        onClick={() => setOpen(v => !v)}
        className="w-full flex items-center justify-between px-4 py-3 bg-gray-50 hover:bg-gray-100 transition-colors text-left"
      >
        <span className="flex items-center gap-2 text-xs font-semibold text-gray-600 uppercase tracking-wide">
          <Sparkles size={13} className="text-brand-500" />
          Base jurídica utilizada · {total} referência{total !== 1 ? 's' : ''}
        </span>
        {open ? <ChevronUp size={14} className="text-gray-400" /> : <ChevronDown size={14} className="text-gray-400" />}
      </button>

      {open && (
        <div className="p-4 grid gap-4 sm:grid-cols-2">
          {leisUtilizadas.length > 0 && (
            <div>
              <p className="flex items-center gap-1.5 text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">
                <BookOpen size={12} /> Leis aplicadas
              </p>
              <ul className="space-y-1.5">
                {leisUtilizadas.map((lei, i) => {
                  const [titulo, ref] = lei.split('|');
                  return (
                    <li key={i} className="flex items-start gap-2">
                      <span className="mt-0.5 w-4 h-4 rounded-full bg-brand-50 text-brand-700 flex items-center justify-center text-[9px] font-bold flex-shrink-0">
                        {i + 1}
                      </span>
                      <div>
                        <p className="text-xs text-gray-800 font-medium leading-tight">{titulo || lei}</p>
                        {ref && <p className="text-[10px] text-gray-400 mt-0.5">{ref}</p>}
                      </div>
                    </li>
                  );
                })}
              </ul>
            </div>
          )}

          {diariosUtilizados.length > 0 && (
            <div>
              <p className="flex items-center gap-1.5 text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">
                <Calendar size={12} /> Diários TCE consultados
              </p>
              <ul className="space-y-1.5">
                {diariosUtilizados.map((d, i) => (
                  <li key={i} className="flex items-center gap-2">
                    <Calendar size={11} className="text-gray-400 flex-shrink-0" />
                    <span className="text-xs text-gray-700">{d}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

// ─── Bolha de mensagem ────────────────────────────────────────────────────────

function Mensagem({ msg }) {
  const isUser = msg.role === 'USER' || msg.role === 'user';

  return (
    <div className={`flex gap-3 ${isUser ? 'flex-row-reverse' : 'flex-row'}`}>
      {/* Avatar */}
      <div className={`w-7 h-7 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5 ${
        isUser ? 'bg-brand-600' : 'bg-gray-100'
      }`}>
        {isUser
          ? <User size={13} className="text-white" />
          : <Bot size={13} className="text-brand-600" />
        }
      </div>

      {/* Balão */}
      <div className={`max-w-[80%] rounded-2xl px-4 py-2.5 ${
        isUser
          ? 'bg-brand-600 text-white rounded-tr-sm'
          : 'bg-gray-50 border border-gray-100 text-gray-800 rounded-tl-sm'
      }`}>
        <p className="text-sm whitespace-pre-wrap leading-relaxed">{msg.conteudo}</p>
        {msg.timestamp && (
          <p className={`text-[10px] mt-1 ${isUser ? 'text-brand-200 text-right' : 'text-gray-400'}`}>
            {fmt(msg.timestamp)}
          </p>
        )}
      </div>
    </div>
  );
}

// ─── Indicador de digitação ───────────────────────────────────────────────────

function TypingIndicator() {
  return (
    <div className="flex gap-3">
      <div className="w-7 h-7 rounded-full bg-gray-100 flex items-center justify-center flex-shrink-0">
        <Bot size={13} className="text-brand-600" />
      </div>
      <div className="bg-gray-50 border border-gray-100 rounded-2xl rounded-tl-sm px-4 py-3">
        <div className="flex gap-1 items-center">
          <span className="w-1.5 h-1.5 rounded-full bg-gray-400 animate-bounce [animation-delay:0ms]" />
          <span className="w-1.5 h-1.5 rounded-full bg-gray-400 animate-bounce [animation-delay:150ms]" />
          <span className="w-1.5 h-1.5 rounded-full bg-gray-400 animate-bounce [animation-delay:300ms]" />
        </div>
      </div>
    </div>
  );
}

// ─── Upload zone ─────────────────────────────────────────────────────────────

function UploadZone({ onFile, disabled }) {
  const [dragging, setDragging] = useState(false);
  const inputRef = useRef(null);

  function handleFile(f) {
    if (!f) return;
    if (f.type !== 'application/pdf') return;
    if (f.size > 20 * 1024 * 1024) return;
    onFile(f);
  }

  return (
    <div
      onDragOver={e => { e.preventDefault(); if (!disabled) setDragging(true); }}
      onDragLeave={() => setDragging(false)}
      onDrop={e => { e.preventDefault(); setDragging(false); if (!disabled) handleFile(e.dataTransfer.files?.[0]); }}
      onClick={() => !disabled && inputRef.current?.click()}
      className={`relative border-2 border-dashed rounded-xl flex flex-col items-center justify-center gap-3 py-14 transition-all cursor-pointer
        ${disabled ? 'opacity-50 cursor-not-allowed' : ''}
        ${dragging ? 'border-brand-400 bg-brand-50' : 'border-gray-200 hover:border-brand-300 hover:bg-gray-50/50'}`}
    >
      <input
        ref={inputRef}
        type="file"
        accept=".pdf,application/pdf"
        className="hidden"
        onChange={e => handleFile(e.target.files?.[0])}
        disabled={disabled}
      />
      <div className="w-12 h-12 rounded-xl bg-gray-100 flex items-center justify-center">
        <Upload size={20} className="text-gray-400" />
      </div>
      <div className="text-center">
        <p className="text-sm font-medium text-gray-700">
          Arraste o PDF aqui ou <span className="text-brand-600">clique para selecionar</span>
        </p>
        <p className="text-xs text-gray-400 mt-1">Declaração / Notificação do município · somente PDF · máx. 20 MB</p>
      </div>
    </div>
  );
}

// ─── Página Principal ─────────────────────────────────────────────────────────

export default function DefesaPage() {
  // Estado do upload
  const [file, setFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState(null);

  // Estado da análise ativa
  const [analise, setAnalise] = useState(null); // DefesaResponse completo

  // Chat
  const [mensagens, setMensagens] = useState([]);
  const [inputChat, setInputChat] = useState('');
  const [enviando, setEnviando] = useState(false);
  const [chatError, setChatError] = useState(null);

  // UI
  const [defesaExpandida, setDefesaExpandida] = useState(true);
  const chatBottomRef = useRef(null);
  const textareaRef = useRef(null);

  // Scroll automático no chat
  useEffect(() => {
    chatBottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [mensagens, enviando]);

  // ── Upload inicial ──────────────────────────────────────────────────────────

  // Mensagens de progresso exibidas durante o upload
  const [loadingStep, setLoadingStep] = useState(0);
  const LOADING_STEPS = [
    'Lendo o documento PDF...',
    'Buscando legislação aplicável na base...',
    'Consultando diários do TCE...',
    'A IA está elaborando a defesa jurídica...',
    'Finalizando e salvando o resultado...',
  ];

  async function handleUpload(f) {
    setFile(f);
    setUploading(true);
    setUploadError(null);
    setAnalise(null);
    setMensagens([]);
    setLoadingStep(0);

    // Avança as mensagens de progresso a cada 8 segundos
    const stepInterval = setInterval(() => {
      setLoadingStep(prev => Math.min(prev + 1, LOADING_STEPS.length - 1));
    }, 8000);

    try {
      const data = await criarDefesa(f);
      setAnalise(data);
      if (data.conversa && data.conversa.length > 0) {
        setMensagens(data.conversa);
      }
    } catch (e) {
      if (e.message === 'TIMEOUT') {
        setUploadError('O documento está demorando mais que o esperado. O servidor pode estar processando — aguarde 1 minuto e tente novamente.');
      } else {
        setUploadError('Erro ao processar o documento. Verifique o arquivo e tente novamente.');
      }
    } finally {
      clearInterval(stepInterval);
      setUploading(false);
    }
  }

  // ── Enviar mensagem de chat ──────────────────────────────────────────────────

  const enviarMensagem = useCallback(async (textoOverride) => {
    const texto = (textoOverride ?? inputChat).trim();
    if (!texto || !analise?.id || enviando) return;

    const msgUser = { role: 'USER', conteudo: texto, timestamp: new Date().toISOString() };
    setMensagens(prev => [...prev, msgUser]);
    setInputChat('');
    setEnviando(true);
    setChatError(null);

    try {
      const data = await enviarMensagemChat(analise.id, texto);
      setAnalise(data);
      if (data.conversa && data.conversa.length > 0) {
        setMensagens(data.conversa);
      }
    } catch (e) {
      setChatError('Erro ao processar instrução. Tente novamente.');
      setMensagens(prev => prev.slice(0, -1)); // remove msg otimista
    } finally {
      setEnviando(false);
    }
  }, [inputChat, analise, enviando]);

  function handleKeyDown(e) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      enviarMensagem();
    }
  }

  // ── Reset ────────────────────────────────────────────────────────────────────

  function resetar() {
    setFile(null);
    setAnalise(null);
    setMensagens([]);
    setInputChat('');
    setUploadError(null);
    setChatError(null);
  }

  // ────────────────────────────────────────────────────────────────────────────
  // RENDER — Fase 1: Upload
  // ────────────────────────────────────────────────────────────────────────────

  if (!analise && !uploading) {
    return (
      <div className="max-w-2xl mx-auto">
        <PageHeader
          title="Gerar Defesa"
          description="Envie a declaração do município e refine a defesa via chat interativo"
        />

        {uploadError && (
          <div className="mb-4">
            <Alert variant="error">{uploadError}</Alert>
          </div>
        )}

        <Card>
          <UploadZone onFile={handleUpload} disabled={false} />

          <div className="mt-5">
            <p className="text-xs font-semibold text-gray-600 uppercase tracking-wide mb-3">Como funciona</p>
            <ol className="space-y-2">
              {[
                'Faça upload do PDF com a declaração ou notificação do município.',
                'A IA analisa o documento e gera uma defesa jurídica baseada no RAG.',
                'Use o chat para refinar a defesa com comandos diretos.',
                'Baixe o PDF final a qualquer momento.',
              ].map((s, i) => (
                <li key={i} className="flex gap-3 text-xs text-gray-600">
                  <span className="w-5 h-5 rounded-full bg-brand-50 text-brand-700 flex items-center justify-center font-bold flex-shrink-0 text-[10px]">
                    {i + 1}
                  </span>
                  {s}
                </li>
              ))}
            </ol>
          </div>
        </Card>
      </div>
    );
  }

  // ────────────────────────────────────────────────────────────────────────────
  // RENDER — Fase 2: Processando upload
  // ────────────────────────────────────────────────────────────────────────────

  if (uploading) {
    return (
      <div className="max-w-2xl mx-auto">
        <PageHeader title="Gerar Defesa" description="Analisando o documento..." />
        <Card>
          <div className="flex flex-col items-center justify-center py-16 gap-5">
            <Spinner size={36} />
            <div className="text-center space-y-1">
              <p className="text-sm font-medium text-gray-700">{file?.name}</p>
              <p className="text-xs text-brand-600 font-medium">{LOADING_STEPS[loadingStep]}</p>
              <p className="text-xs text-gray-400 mt-2">
                Documentos grandes podem levar até 2 minutos. Não feche a página.
              </p>
            </div>
            {/* Barra de progresso simulada */}
            <div className="w-64 h-1.5 bg-gray-100 rounded-full overflow-hidden">
              <div
                className="h-full bg-brand-500 rounded-full transition-all duration-[8000ms] ease-linear"
                style={{ width: `${Math.min(((loadingStep + 1) / LOADING_STEPS.length) * 90, 90)}%` }}
              />
            </div>
          </div>
        </Card>
      </div>
    );
  }

  // ────────────────────────────────────────────────────────────────────────────
  // RENDER — Fase 3: Chat ativo
  // ────────────────────────────────────────────────────────────────────────────

  return (
    <div className="max-w-4xl mx-auto">
      {/* Header */}
      <div className="flex items-start justify-between gap-4 mb-6">
        <div>
          <h1 className="text-lg font-semibold text-gray-900">Defesa em Andamento</h1>
          <p className="text-sm text-gray-500 mt-0.5">
            {analise.nomeArquivo || file?.name} · ID #{analise.id}
          </p>
        </div>
        <div className="flex gap-2 flex-shrink-0">
          <Link href="/parecer">
            <Button variant="secondary">
              <Scale size={15} className="text-green-600" />
              <span className="text-green-700">Parecer Jurídico</span>
            </Button>
          </Link>
          <Button
            variant="secondary"
            onClick={() => baixarPdfDefesa(analise.id, analise.nomeArquivo)}
          >
            <Download size={15} />
            Baixar PDF
          </Button>
          <Button variant="ghost" onClick={resetar} title="Novo documento">
            <RotateCcw size={15} />
          </Button>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-[1fr_380px]">

        {/* ── Coluna esquerda: defesa + metadados ─────────────────────────── */}
        <div className="space-y-4 min-w-0">

          {/* Resultado da Defesa */}
          <Card>
            <button
              onClick={() => setDefesaExpandida(v => !v)}
              className="w-full flex items-center justify-between mb-3 text-left"
            >
              <span className="flex items-center gap-2 text-sm font-semibold text-gray-800">
                <FileText size={15} className="text-brand-600" />
                Defesa Atual
              </span>
              {defesaExpandida
                ? <ChevronUp size={14} className="text-gray-400" />
                : <ChevronDown size={14} className="text-gray-400" />
              }
            </button>

            {defesaExpandida && (
              <div className="bg-gray-50 rounded-lg p-4 max-h-[420px] overflow-y-auto scrollbar-thin">
                <pre className="text-xs text-gray-700 whitespace-pre-wrap font-sans leading-relaxed">
                  {analise.resultadoDefesa || 'Aguardando resultado...'}
                </pre>
              </div>
            )}
          </Card>

          {/* Metadados: leis + diários */}
          {analise && (
            <MetadadosPanel
              leisUtilizadas={analise.leisUtilizadas || []}
              diariosUtilizados={analise.diariosUtilizados || []}
            />
          )}
        </div>

        {/* ── Coluna direita: chat ─────────────────────────────────────────── */}
        <div className="flex flex-col bg-white border border-gray-100 rounded-xl overflow-hidden" style={{ height: '620px' }}>

          {/* Header do chat */}
          <div className="px-4 py-3 border-b border-gray-100 bg-gray-50/80 flex items-center gap-2">
            <div className="w-6 h-6 rounded-full bg-brand-600 flex items-center justify-center">
              <Bot size={12} className="text-white" />
            </div>
            <div>
              <p className="text-xs font-semibold text-gray-700">Assistente Jurídico</p>
              <p className="text-[10px] text-gray-400">Refine a defesa com comandos diretos</p>
            </div>
          </div>

          {/* Botões de ação rápida */}
          <div className="px-3 py-2.5 border-b border-gray-100 bg-white">
            <p className="text-[10px] font-semibold text-gray-400 uppercase tracking-wide mb-2">Ações rápidas</p>
            <div className="flex flex-wrap gap-1.5">
              {ACOES_RAPIDAS.map((acao) => {
                const c = COLOR_MAP[acao.color];
                const Icon = acao.icon;
                if (acao.destaque) {
                  return (
                    <button
                      key={acao.label}
                      onClick={() => enviarMensagem(acao.instrucao)}
                      disabled={enviando}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all disabled:opacity-40 disabled:cursor-not-allowed bg-green-500 hover:bg-green-600 text-white border-green-600 shadow-sm"
                    >
                      <Icon size={11} />
                      {acao.label}
                    </button>
                  );
                }
                return (
                  <button
                    key={acao.label}
                    onClick={() => enviarMensagem(acao.instrucao)}
                    disabled={enviando}
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium border transition-colors disabled:opacity-40 disabled:cursor-not-allowed ${c.btn}`}
                  >
                    <Icon size={11} className={c.icon} />
                    {acao.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Mensagens */}
          <div className="flex-1 overflow-y-auto scrollbar-thin px-4 py-4 space-y-4">
            {mensagens.length === 0 && !enviando && (
              <div className="flex flex-col items-center justify-center h-full text-center gap-3 py-8">
                <div className="w-10 h-10 rounded-full bg-brand-50 flex items-center justify-center">
                  <MessageSquare size={18} className="text-brand-500" />
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-600">Defesa gerada!</p>
                  <p className="text-xs text-gray-400 mt-1 max-w-[220px]">
                    Use os botões acima ou escreva uma instrução para refinar o documento.
                  </p>
                </div>
              </div>
            )}

            {mensagens.map((msg, i) => (
              <Mensagem key={msg.id ?? i} msg={msg} />
            ))}

            {enviando && <TypingIndicator />}

            {chatError && (
              <div className="flex items-center gap-2 text-xs text-red-600 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
                <AlertTriangle size={12} />
                {chatError}
              </div>
            )}

            <div ref={chatBottomRef} />
          </div>

          {/* Input do chat */}
          <div className="px-3 py-3 border-t border-gray-100 bg-white">
            <div className="flex gap-2 items-end">
              <textarea
                ref={textareaRef}
                value={inputChat}
                onChange={e => setInputChat(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Ex: O município errou. Atenue a multa com boa-fé..."
                rows={2}
                disabled={enviando}
                className="flex-1 resize-none text-sm border border-gray-200 rounded-lg px-3 py-2 bg-white text-gray-900 placeholder:text-gray-400 outline-none transition-colors focus:ring-2 focus:ring-brand-500/20 focus:border-brand-400 disabled:opacity-50 scrollbar-thin"
              />
              <button
                onClick={() => enviarMensagem()}
                disabled={!inputChat.trim() || enviando}
                className="w-9 h-9 rounded-lg bg-brand-600 hover:bg-brand-700 text-white flex items-center justify-center transition-colors disabled:opacity-40 disabled:cursor-not-allowed flex-shrink-0"
              >
                {enviando
                  ? <Loader2 size={15} className="animate-spin" />
                  : <Send size={15} />
                }
              </button>
            </div>
            <p className="text-[10px] text-gray-400 mt-1.5 pl-0.5">
              Enter para enviar · Shift+Enter para nova linha
            </p>
          </div>

        </div>
      </div>
    </div>
  );
}
