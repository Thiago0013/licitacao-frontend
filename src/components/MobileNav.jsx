'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Menu,
  X,
  LayoutDashboard,
  BookOpen,
  Shield,
  ClipboardList,
  Newspaper,
} from 'lucide-react';

const navItems = [
  { href: '/',          label: 'Dashboard',   Icon: LayoutDashboard },
  { href: '/leis',      label: 'Leis',         Icon: BookOpen         },
  { href: '/defesa',    label: 'Gerar Defesa', Icon: Shield           },
  { href: '/historico', label: 'Histórico',    Icon: ClipboardList    },
  { href: '/tce',       label: 'Diário TCE',   Icon: Newspaper        },
];

export default function MobileNav() {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();

  return (
    <header className="md:hidden bg-white border-b border-gray-100 sticky top-0 z-50">
      <div className="flex items-center justify-between px-4 h-14">
        <span className="text-sm font-semibold text-brand-700 tracking-wide uppercase">
          Licitação Municipal
        </span>
        <button
          onClick={() => setOpen(!open)}
          className="p-2 rounded-lg text-gray-500 hover:bg-gray-50"
          aria-label="Menu"
        >
          {open ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>

      {open && (
        <nav className="bg-white border-t border-gray-100 px-3 pb-4 space-y-0.5">
          {navItems.map(({ href, label, Icon }) => {
            const active = pathname === href || (href !== '/' && pathname.startsWith(href));
            return (
              <Link
                key={href}
                href={href}
                onClick={() => setOpen(false)}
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
        </nav>
      )}
    </header>
  );
}
