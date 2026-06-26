'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  BookOpen,
  Shield,
  ClipboardList,
  Newspaper,
  Plus,
} from 'lucide-react';

const navItems = [
  { href: '/',          label: 'Dashboard',    Icon: LayoutDashboard },
  { href: '/leis',      label: 'Leis',          Icon: BookOpen         },
  { href: '/defesa',    label: 'Gerar Defesa',  Icon: Shield           },
  { href: '/historico', label: 'Histórico',     Icon: ClipboardList    },
  { href: '/tce',       label: 'Diário TCE',    Icon: Newspaper        },
];

export default function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="hidden md:flex flex-col w-60 bg-white border-r border-gray-100 min-h-screen sticky top-0">
      {/* Logo */}
      <div className="px-6 py-5 border-b border-gray-100">
        <span className="text-sm font-semibold text-brand-700 tracking-wide uppercase">
          Licitação
        </span>
        <p className="text-xs text-gray-400 mt-0.5">Municipal · Painel</p>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-3 py-4 space-y-0.5">
        {navItems.map(({ href, label, Icon }) => {
          const active = pathname === href || (href !== '/' && pathname.startsWith(href));
          return (
            <Link
              key={href}
              href={href}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                active
                  ? 'bg-brand-50 text-brand-700'
                  : 'text-gray-500 hover:bg-gray-50 hover:text-gray-900'
              }`}
            >
              <Icon size={18} strokeWidth={1.75} />
              {label}
            </Link>
          );
        })}

        {/* Separador + atalho Nova Lei */}
        <div className="pt-3 mt-2 border-t border-gray-100">
          <Link
            href="/leis/nova"
            className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors text-green-600 hover:bg-green-50 hover:text-green-700"
          >
            <Plus size={18} strokeWidth={1.75} />
            Adicionar Lei
          </Link>
        </div>
      </nav>

      {/* Footer */}
      <div className="px-6 py-4 border-t border-gray-100">
        <p className="text-xs text-gray-400">v1.0.0 · Sistema RAG</p>
      </div>
    </aside>
  );
}
