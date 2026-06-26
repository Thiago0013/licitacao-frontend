'use client';

import { useEffect, useState } from 'react';
import { BookOpen, ClipboardList, Shield, Newspaper, CheckCircle, XCircle } from 'lucide-react';
import { getLeis, getHistorico, getHealth } from '@/lib/api';
import { Card, StatCard, Spinner, Alert, PageHeader } from '@/components/ui';

export default function DashboardPage() {
  const [stats, setStats] = useState({ leis: 0, historico: 0 });
  const [health, setHealth] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    async function load() {
      try {
        const [leis, historico, healthData] = await Promise.all([
          getLeis().catch(() => []),
          getHistorico().catch(() => []),
          getHealth().catch(() => null),
        ]);
        setStats({ leis: leis.length, historico: historico.length });
        setHealth(healthData);
      } catch (e) {
        setError('Não foi possível carregar os dados. Verifique a conexão com o servidor.');
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  return (
    <div className="max-w-4xl mx-auto">
      <PageHeader
        title="Dashboard"
        description="Visão geral do sistema de licitações municipais"
      />

      {error && (
        <div className="mb-6">
          <Alert variant="error">{error}</Alert>
        </div>
      )}

      {/* Status do servidor */}
      <Card className="mb-6">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs font-medium text-gray-500 uppercase tracking-wide">Servidor</p>
            <p className="text-sm text-gray-700 mt-0.5">
              {loading ? 'Verificando...' : health?.status === 'UP' ? health.servico : 'Servidor offline'}
            </p>
          </div>
          <div className="flex items-center gap-2">
            {loading ? (
              <Spinner size={18} />
            ) : health?.status === 'UP' ? (
              <>
                <CheckCircle size={18} className="text-green-500" />
                <span className="text-xs font-medium text-green-600">Online</span>
              </>
            ) : (
              <>
                <XCircle size={18} className="text-red-500" />
                <span className="text-xs font-medium text-red-500">Offline</span>
              </>
            )}
          </div>
        </div>
        <div className="mt-3 pt-3 border-t border-gray-100">
          <p className="text-xs text-gray-400">
            API: <span className="font-mono">http://72.61.5.219:8080</span>
          </p>
        </div>
      </Card>

      {/* Estatísticas */}
      {loading ? (
        <div className="flex items-center justify-center py-16">
          <Spinner size={28} />
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <StatCard
            label="Leis cadastradas"
            value={stats.leis}
            Icon={BookOpen}
            color="blue"
          />
          <StatCard
            label="Defesas geradas"
            value={stats.historico}
            Icon={Shield}
            color="green"
          />
          <StatCard
            label="Análises (RAG)"
            value={stats.historico}
            Icon={ClipboardList}
            color="purple"
          />
          <StatCard
            label="Diários TCE"
            value="—"
            Icon={Newspaper}
            color="yellow"
          />
        </div>
      )}

      {/* Cards de acesso rápido */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <QuickCard
          href="/leis"
          title="Gerenciar Leis"
          description="Cadastre, edite e remova leis para compor a base de conhecimento do sistema RAG."
          Icon={BookOpen}
          color="blue"
        />
        <QuickCard
          href="/defesa"
          title="Gerar Defesa"
          description="Envie a declaração do município e receba um PDF de defesa elaborado por IA."
          Icon={Shield}
          color="green"
        />
        <QuickCard
          href="/historico"
          title="Ver Histórico"
          description="Consulte todas as análises realizadas e acesse os resultados gerados anteriormente."
          Icon={ClipboardList}
          color="purple"
        />
        <QuickCard
          href="/tce"
          title="Diário TCE"
          description="Dispare manualmente o download e fatiamento do Diário Oficial do TCE do dia."
          Icon={Newspaper}
          color="yellow"
        />
      </div>
    </div>
  );
}

function QuickCard({ href, title, description, Icon, color }) {
  const colors = {
    blue:   'bg-brand-50 text-brand-600',
    green:  'bg-green-50 text-green-600',
    purple: 'bg-purple-50 text-purple-600',
    yellow: 'bg-yellow-50 text-yellow-600',
  };
  return (
    <a href={href} className="block">
      <Card className="hover:border-gray-200 hover:shadow-sm transition-all cursor-pointer h-full">
        <div className="flex items-start gap-4">
          <div className={`w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0 ${colors[color]}`}>
            <Icon size={18} strokeWidth={1.75} />
          </div>
          <div>
            <p className="text-sm font-semibold text-gray-900">{title}</p>
            <p className="text-xs text-gray-500 mt-1 leading-relaxed">{description}</p>
          </div>
        </div>
      </Card>
    </a>
  );
}
