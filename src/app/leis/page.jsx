'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Plus, Search, Trash2, Pencil, ChevronRight } from 'lucide-react';
import { getLeis, deleteLei } from '@/lib/api';
import { PageHeader, Button, Input, Empty, Spinner, Alert, Badge } from '@/components/ui';

export default function LeisPage() {
  const [leis, setLeis] = useState([]);
  const [filtered, setFiltered] = useState([]);
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [deleting, setDeleting] = useState(null);

  useEffect(() => {
    load();
  }, []);

  useEffect(() => {
    const q = query.toLowerCase();
    setFiltered(
      q
        ? leis.filter(
            (l) =>
              l.titulo?.toLowerCase().includes(q) ||
              l.referencia?.toLowerCase().includes(q)
          )
        : leis
    );
  }, [query, leis]);

  async function load() {
    try {
      setError(null);
      setLoading(true);
      const data = await getLeis();
      setLeis(data);
      setFiltered(data);
    } catch (e) {
      setError('Não foi possível carregar as leis.');
    } finally {
      setLoading(false);
    }
  }

  async function handleDelete(id) {
    if (!confirm('Tem certeza que deseja excluir esta lei?')) return;
    setDeleting(id);
    try {
      await deleteLei(id);
      setLeis((prev) => prev.filter((l) => l.id !== id));
    } catch (e) {
      alert('Erro ao excluir a lei.');
    } finally {
      setDeleting(null);
    }
  }

  return (
    <div className="max-w-4xl mx-auto">
      <PageHeader
        title="Leis"
        description="Base de conhecimento jurídico para o sistema RAG"
        action={
          <Link href="/leis/nova">
            <Button>
              <Plus size={16} />
              Nova lei
            </Button>
          </Link>
        }
      />

      {error && (
        <div className="mb-4">
          <Alert variant="error">{error}</Alert>
        </div>
      )}

      {/* Busca */}
      <div className="mb-4 relative">
        <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
        <input
          type="text"
          placeholder="Buscar por título ou referência..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="w-full pl-9 pr-4 py-2 text-sm border border-gray-200 rounded-lg bg-white text-gray-900 placeholder:text-gray-400 outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-400"
        />
      </div>

      {/* Lista */}
      {loading ? (
        <div className="flex items-center justify-center py-20">
          <Spinner size={28} />
        </div>
      ) : filtered.length === 0 ? (
        <Empty
          title={query ? 'Nenhuma lei encontrada' : 'Nenhuma lei cadastrada'}
          description={query ? 'Tente outro termo de busca.' : 'Cadastre leis para compor a base de conhecimento.'}
        />
      ) : (
        <div className="space-y-2">
          {filtered.map((lei) => (
            <div
              key={lei.id}
              className="bg-white border border-gray-100 rounded-xl px-4 py-3.5 flex items-start justify-between gap-4 hover:border-gray-200 transition-colors"
            >
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <p className="text-sm font-medium text-gray-900 truncate">{lei.titulo}</p>
                  {lei.referencia && (
                    <Badge variant="gray">{lei.referencia}</Badge>
                  )}
                  {lei.tipoEsfera && (
                    <Badge variant={
                      lei.tipoEsfera === 'FEDERAL'   ? 'blue'   :
                      lei.tipoEsfera === 'ESTADUAL'  ? 'purple' :
                      lei.tipoEsfera === 'MUNICIPAL' ? 'green'  : 'gray'
                    }>
                      {lei.tipoEsfera.charAt(0) + lei.tipoEsfera.slice(1).toLowerCase()}
                    </Badge>
                  )}
                  {lei.municipio && (
                    <Badge variant="yellow">{lei.municipio}</Badge>
                  )}
                </div>
                {lei.conteudo && (
                  <p className="text-xs text-gray-400 mt-1 line-clamp-2">{lei.conteudo}</p>
                )}
              </div>

              <div className="flex items-center gap-1 flex-shrink-0">
                <Link href={`/leis/${lei.id}`}>
                  <button className="p-2 rounded-lg text-gray-400 hover:text-brand-600 hover:bg-brand-50 transition-colors">
                    <Pencil size={15} />
                  </button>
                </Link>
                <button
                  onClick={() => handleDelete(lei.id)}
                  disabled={deleting === lei.id}
                  className="p-2 rounded-lg text-gray-400 hover:text-red-500 hover:bg-red-50 transition-colors disabled:opacity-50"
                >
                  {deleting === lei.id ? <Spinner size={15} /> : <Trash2 size={15} />}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {!loading && filtered.length > 0 && (
        <p className="text-xs text-gray-400 mt-4 text-right">
          {filtered.length} {filtered.length === 1 ? 'lei' : 'leis'} encontrada{filtered.length > 1 ? 's' : ''}
        </p>
      )}
    </div>
  );
}
