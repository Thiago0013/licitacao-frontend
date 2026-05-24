'use client';

import { useEffect, useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';
import { getLei, updateLei } from '@/lib/api';
import { PageHeader, Button, Input, Textarea, Alert, Card, Spinner } from '@/components/ui';

export default function EditarLeiPage() {
  const router = useRouter();
  const { id } = useParams();
  const [form, setForm] = useState({ titulo: '', referencia: '', conteudo: '' });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);
  const [serverError, setServerError] = useState(null);

  useEffect(() => {
    async function load() {
      try {
        const lei = await getLei(id);
        setForm({ titulo: lei.titulo || '', referencia: lei.referencia || '', conteudo: lei.conteudo || '' });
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
      await updateLei(id, form.titulo, form.referencia, form.conteudo);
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
            onChange={(e) => setForm({ ...form, titulo: e.target.value })}
            error={errors.titulo}
          />
          <Input
            id="referencia"
            label="Referência"
            value={form.referencia}
            onChange={(e) => setForm({ ...form, referencia: e.target.value })}
            error={errors.referencia}
          />
          <Textarea
            id="conteudo"
            label="Conteúdo *"
            value={form.conteudo}
            onChange={(e) => setForm({ ...form, conteudo: e.target.value })}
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
