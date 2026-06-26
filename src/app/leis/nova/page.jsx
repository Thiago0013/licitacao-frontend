'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';
import { createLei } from '@/lib/api';
import { PageHeader, Button, Input, Textarea, Alert, Card } from '@/components/ui';

const ESFERAS = [
  { value: '', label: 'Não informado' },
  { value: 'FEDERAL',   label: 'Federal' },
  { value: 'ESTADUAL',  label: 'Estadual' },
  { value: 'MUNICIPAL', label: 'Municipal' },
  { value: 'DISTRITAL', label: 'Distrital' },
  { value: 'OUTRO',     label: 'Outro (resolução, portaria, etc.)' },
];

export default function NovaLeiPage() {
  const router = useRouter();
  const [form, setForm] = useState({
    titulo: '', referencia: '', conteudo: '', municipio: '', tipoEsfera: '',
  });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [serverError, setServerError] = useState(null);

  function set(field, value) {
    setForm(f => ({ ...f, [field]: value }));
  }

  function validate() {
    const e = {};
    if (!form.titulo.trim())   e.titulo   = 'O título é obrigatório.';
    if (!form.conteudo.trim()) e.conteudo  = 'O conteúdo é obrigatório.';
    return e;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length > 0) return setErrors(errs);
    setErrors({});
    setLoading(true);
    setServerError(null);
    try {
      await createLei(form.titulo, form.referencia, form.conteudo, form.municipio, form.tipoEsfera);
      router.push('/leis');
    } catch {
      setServerError('Erro ao cadastrar lei. Tente novamente.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="max-w-2xl mx-auto">
      <div className="mb-6">
        <button
          onClick={() => router.back()}
          className="inline-flex items-center gap-1.5 text-sm text-gray-500 hover:text-gray-900 mb-4"
        >
          <ArrowLeft size={15} />
          Voltar
        </button>
        <PageHeader title="Nova lei" description="Adicione uma lei à base de conhecimento" />
      </div>

      {serverError && (
        <div className="mb-4">
          <Alert variant="error">{serverError}</Alert>
        </div>
      )}

      <Card>
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            id="titulo"
            label="Título *"
            placeholder="Ex.: Lei de Licitações e Contratos"
            value={form.titulo}
            onChange={e => set('titulo', e.target.value)}
            error={errors.titulo}
          />
          <Input
            id="referencia"
            label="Referência"
            placeholder="Ex.: Lei nº 14.133/2021"
            value={form.referencia}
            onChange={e => set('referencia', e.target.value)}
            error={errors.referencia}
          />

          {/* Esfera + Município lado a lado */}
          <div className="grid grid-cols-2 gap-4">
            <div className="flex flex-col gap-1">
              <label className="text-xs font-medium text-gray-700" htmlFor="tipoEsfera">
                Tipo de esfera
              </label>
              <select
                id="tipoEsfera"
                value={form.tipoEsfera}
                onChange={e => set('tipoEsfera', e.target.value)}
                className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg bg-white text-gray-900 outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-400"
              >
                {ESFERAS.map(o => (
                  <option key={o.value} value={o.value}>{o.label}</option>
                ))}
              </select>
            </div>

            <Input
              id="municipio"
              label="Município"
              placeholder="Ex.: Icó, Fortaleza..."
              value={form.municipio}
              onChange={e => set('municipio', e.target.value)}
            />
          </div>

          <Textarea
            id="conteudo"
            label="Conteúdo *"
            placeholder="Cole aqui o texto completo da lei ou dispositivos legais relevantes..."
            value={form.conteudo}
            onChange={e => set('conteudo', e.target.value)}
            error={errors.conteudo}
          />

          <div className="flex gap-3 pt-2">
            <Button 
              type="submit" 
              loading={loading} 
              className="bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm"
            >
              Salvar lei
            </Button>
            <Button 
              variant="secondary" 
              type="button" 
              onClick={() => router.back()}
            >
              Cancelar
            </Button>
        </div>
        </form>
      </Card>
    </div>
  );
}
