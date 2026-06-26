'use client';

import { useEffect, useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';
import { getLei, updateLei } from '@/lib/api';
import { PageHeader, Button, Input, Textarea, Alert, Card, Spinner } from '@/components/ui';

const ESFERAS = [
  { value: '', label: 'Não informado' },
  { value: 'FEDERAL',   label: 'Federal' },
  { value: 'ESTADUAL',  label: 'Estadual' },
  { value: 'MUNICIPAL', label: 'Municipal' },
  { value: 'DISTRITAL', label: 'Distrital' },
  { value: 'OUTRO',     label: 'Outro (resolução, portaria, etc.)' },
];

export default function EditarLeiPage() {
  const router = useRouter();
  const { id } = useParams();
  const [form, setForm] = useState({
    titulo: '', referencia: '', conteudo: '', municipio: '', tipoEsfera: '',
  });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);
  const [serverError, setServerError] = useState(null);

  function set(field, value) {
    setForm(f => ({ ...f, [field]: value }));
  }

  useEffect(() => {
    async function load() {
      try {
        const lei = await getLei(id);
        setForm({
          titulo:     lei.titulo     || '',
          referencia: lei.referencia || '',
          conteudo:   lei.conteudo   || '',
          municipio:  lei.municipio  || '',
          tipoEsfera: lei.tipoEsfera || '',
        });
      } catch {
        setServerError('Não foi possível carregar a lei.');
      } finally {
        setFetching(false);
      }
    }
    load();
  }, [id]);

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
      await updateLei(id, form.titulo, form.referencia, form.conteudo, form.municipio, form.tipoEsfera);
      router.push('/leis');
    } catch {
      setServerError('Erro ao atualizar lei. Tente novamente.');
    } finally {
      setLoading(false);
    }
  }

  if (fetching) {
    return (
      <div className="flex items-center justify-center py-20">
        <Spinner size={28} />
      </div>
    );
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
        <PageHeader title="Editar lei" description={`ID #${id}`} />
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
            value={form.titulo}
            onChange={e => set('titulo', e.target.value)}
            error={errors.titulo}
          />
          <Input
            id="referencia"
            label="Referência"
            value={form.referencia}
            onChange={e => set('referencia', e.target.value)}
            error={errors.referencia}
          />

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
            value={form.conteudo}
            onChange={e => set('conteudo', e.target.value)}
            error={errors.conteudo}
          />

          <div className="flex gap-3 pt-2">
            <Button type="submit" loading={loading}>
              Salvar alterações
            </Button>
            <Button variant="secondary" type="button" onClick={() => router.back()}>
              Cancelar
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
}
