'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';
import { createLei } from '@/lib/api';
import { PageHeader, Button, Input, Textarea, Alert, Card } from '@/components/ui';

export default function NovaLeiPage() {
  const router = useRouter();
  const [form, setForm] = useState({ titulo: '', referencia: '', conteudo: '' });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [serverError, setServerError] = useState(null);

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
      await createLei(form.titulo, form.referencia, form.conteudo);
      router.push('/leis');
    } catch (err) {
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
            onChange={(e) => setForm({ ...form, titulo: e.target.value })}
            error={errors.titulo}
          />
          <Input
            id="referencia"
            label="Referência"
            placeholder="Ex.: Lei nº 14.133/2021"
            value={form.referencia}
            onChange={(e) => setForm({ ...form, referencia: e.target.value })}
            error={errors.referencia}
          />
          <Textarea
            id="conteudo"
            label="Conteúdo *"
            placeholder="Cole aqui o texto completo da lei ou dispositivos legais relevantes..."
            value={form.conteudo}
            onChange={(e) => setForm({ ...form, conteudo: e.target.value })}
            error={errors.conteudo}
          />
          <div className="flex gap-3 pt-2">
            <Button type="submit" loading={loading}>
              Salvar lei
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
