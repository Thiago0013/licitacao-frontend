'use client';

import { useState, useRef } from 'react';
import { Upload, FileText, Download, X } from 'lucide-react';
import { gerarDefesa } from '@/lib/api';
import { PageHeader, Button, Alert, Card, Spinner } from '@/components/ui';

export default function DefesaPage() {
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState(null);
  const [dragging, setDragging] = useState(false);
  const inputRef = useRef(null);

  function handleFile(f) {
    if (!f) return;
    if (f.type !== 'application/pdf') {
      setError('Somente arquivos PDF são aceitos.');
      return;
    }
    if (f.size > 20 * 1024 * 1024) {
      setError('O arquivo não pode ultrapassar 20 MB.');
      return;
    }
    setError(null);
    setSuccess(false);
    setFile(f);
  }

  function handleDrop(e) {
    e.preventDefault();
    setDragging(false);
    const f = e.dataTransfer.files?.[0];
    handleFile(f);
  }

  async function handleSubmit() {
    if (!file) return;
    setLoading(true);
    setError(null);
    setSuccess(false);
    try {
      const blob = await gerarDefesa(file);
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `defesa_pronta_${file.name}`;
      a.click();
      URL.revokeObjectURL(url);
      setSuccess(true);
    } catch (e) {
      setError('Erro ao gerar a defesa. Verifique o arquivo e tente novamente.');
    } finally {
      setLoading(false);
    }
  }

  const sizeMB = file ? (file.size / 1024 / 1024).toFixed(2) : null;

  return (
    <div className="max-w-2xl mx-auto">
      <PageHeader
        title="Gerar Defesa"
        description="Envie a declaração do município e receba o PDF de defesa elaborado por IA"
      />

      {error && (
        <div className="mb-4">
          <Alert variant="error">{error}</Alert>
        </div>
      )}

      {success && (
        <div className="mb-4">
          <Alert variant="success">
            Defesa gerada com sucesso! O download foi iniciado automaticamente.
          </Alert>
        </div>
      )}

      <Card>
        {/* Drop zone */}
        <div
          onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
          onDragLeave={() => setDragging(false)}
          onDrop={handleDrop}
          onClick={() => !file && inputRef.current?.click()}
          className={`relative border-2 border-dashed rounded-xl flex flex-col items-center justify-center gap-3 py-12 transition-colors cursor-pointer
            ${dragging
              ? 'border-brand-400 bg-brand-50'
              : file
              ? 'border-gray-200 bg-gray-50 cursor-default'
              : 'border-gray-200 hover:border-brand-300 hover:bg-gray-50'
            }`}
        >
          <input
            ref={inputRef}
            type="file"
            accept=".pdf,application/pdf"
            className="hidden"
            onChange={(e) => handleFile(e.target.files?.[0])}
          />

          {file ? (
            <>
              <div className="w-12 h-12 rounded-xl bg-brand-50 flex items-center justify-center">
                <FileText size={22} className="text-brand-600" />
              </div>
              <div className="text-center">
                <p className="text-sm font-medium text-gray-900">{file.name}</p>
                <p className="text-xs text-gray-400 mt-0.5">{sizeMB} MB · PDF</p>
              </div>
              <button
                onClick={(e) => { e.stopPropagation(); setFile(null); setSuccess(false); }}
                className="absolute top-3 right-3 p-1.5 rounded-lg text-gray-400 hover:text-gray-600 hover:bg-gray-100"
              >
                <X size={15} />
              </button>
            </>
          ) : (
            <>
              <div className="w-12 h-12 rounded-xl bg-gray-100 flex items-center justify-center">
                <Upload size={20} className="text-gray-400" />
              </div>
              <div className="text-center">
                <p className="text-sm font-medium text-gray-700">
                  Arraste o PDF aqui ou <span className="text-brand-600">clique para selecionar</span>
                </p>
                <p className="text-xs text-gray-400 mt-1">Somente PDF · máx. 20 MB</p>
              </div>
            </>
          )}
        </div>

        {/* Botão */}
        <div className="mt-4 flex gap-3">
          <Button
            onClick={handleSubmit}
            disabled={!file}
            loading={loading}
            className="flex-1 sm:flex-none"
          >
            {loading ? 'Processando com IA...' : (
              <>
                <Download size={16} />
                Gerar defesa
              </>
            )}
          </Button>
          {file && !loading && (
            <Button variant="secondary" onClick={() => { setFile(null); setSuccess(false); }}>
              Limpar
            </Button>
          )}
        </div>

        {loading && (
          <div className="mt-4">
            <Alert variant="info">
              A IA está analisando o documento e gerando a defesa. Isso pode levar alguns segundos...
            </Alert>
          </div>
        )}
      </Card>

      {/* Instruções */}
      <Card className="mt-4">
        <p className="text-xs font-semibold text-gray-700 uppercase tracking-wide mb-3">Como funciona</p>
        <ol className="space-y-2.5">
          {[
            'Faça o upload do PDF com a declaração ou notificação do município.',
            'O sistema extrai o texto e busca leis relacionadas na base vetorial.',
            'O Gemini gera uma defesa jurídica baseada nas leis e no conteúdo.',
            'O PDF diagramado é gerado e baixado automaticamente.',
          ].map((step, i) => (
            <li key={i} className="flex gap-3 text-xs text-gray-600">
              <span className="w-5 h-5 rounded-full bg-brand-50 text-brand-700 flex items-center justify-center font-semibold flex-shrink-0 text-[10px]">
                {i + 1}
              </span>
              {step}
            </li>
          ))}
        </ol>
      </Card>
    </div>
  );
}
