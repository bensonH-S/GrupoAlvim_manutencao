'use client';

import Link from 'next/link';
import Image from 'next/image';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import {
  getToken,
  getUsuario,
  logout,
  podeAbrirChamado,
  UsuarioSessao,
} from '@/lib/auth';
import { PERFIL_LABEL } from '@/lib/chamados';

const NAV = [
  { href: '/dashboard', label: 'Painel', icon: '▣', match: (p: string) => p === '/dashboard' },
  {
    href: '/dashboard/novo',
    label: 'Abrir chamado',
    icon: '＋',
    match: (p: string) => p === '/dashboard/novo',
    requiresAbrir: true,
    mobileCta: true,
  },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const [usuario, setUsuario] = useState<UsuarioSessao | null>(null);

  useEffect(() => {
    if (!getToken()) {
      router.replace('/');
      return;
    }
    setUsuario(getUsuario());
  }, [router]);

  function sair() {
    logout();
    router.replace('/');
  }

  const abreChamado = usuario ? podeAbrirChamado(usuario.perfil) : false;
  const navItems = NAV.filter((item) => !item.requiresAbrir || abreChamado);

  return (
    <div className="app-layout">
      <aside className="sidebar">
        <div className="sidebar-brand">
          <Image
            src="/logo-grupo-alvim.png"
            alt="Grupo Alvim"
            width={160}
            height={64}
            priority
            className="sidebar-logo"
          />
          <span className="sidebar-app-name">Portal de Manutenção</span>
        </div>

        <nav className="sidebar-nav">
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={
                item.match(pathname)
                  ? 'nav-link nav-link-active'
                  : item.requiresAbrir
                    ? 'nav-link nav-link-cta'
                    : 'nav-link'
              }
            >
              <span className="nav-icon">{item.icon}</span>
              {item.label}
            </Link>
          ))}
        </nav>

        {usuario && (
          <div className="sidebar-user">
            <div className="sidebar-avatar">
              {usuario.nome.charAt(0).toUpperCase()}
            </div>
            <div>
              <strong>{usuario.nome}</strong>
              <span>{PERFIL_LABEL[usuario.perfil] ?? usuario.perfil}</span>
            </div>
          </div>
        )}

        <button type="button" className="sidebar-logout" onClick={sair}>
          Sair da conta
        </button>
      </aside>

      <div className="app-main">
        <header className="topbar">
          <div>
            <p className="topbar-eyebrow">Grupo Alvim</p>
            <h1 className="topbar-title">
              {pathname === '/dashboard/novo'
                ? 'Abrir chamado'
                : 'Central de chamados'}
            </h1>
          </div>
          {abreChamado && pathname !== '/dashboard/novo' && (
            <Link href="/dashboard/novo" className="btn btn-primary">
              + Novo chamado
            </Link>
          )}
        </header>
        <div className="app-content">{children}</div>
      </div>

      <nav className="mobile-bottom-nav" aria-label="Menu principal">
        {navItems.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className={
              item.match(pathname)
                ? 'nav-active'
                : item.mobileCta
                  ? 'nav-cta'
                  : ''
            }
          >
            {item.label}
          </Link>
        ))}
      </nav>
    </div>
  );
}
