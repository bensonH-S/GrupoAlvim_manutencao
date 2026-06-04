'use client';

import Image from 'next/image';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { apiLogin } from '@/lib/api';

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [erro, setErro] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErro('');
    setLoading(true);
    try {
      const data = await apiLogin(email, senha);
      localStorage.setItem('token', data.accessToken);
      localStorage.setItem('usuario', JSON.stringify(data.usuario));
      router.push('/dashboard');
    } catch (err) {
      setErro(err instanceof Error ? err.message : 'E-mail ou senha incorretos');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="login-page">
      <section className="login-brand">
        <div className="login-brand-inner">
          <Image
            src="/logo-grupo-alvim.png"
            alt="Grupo Alvim"
            width={220}
            height={88}
            priority
          />
          <h2>Portal de Manutenção</h2>
          <p>
            Abertura e acompanhamento de chamados, orçamentos e manutenção com
            a identidade e o padrão Grupo Alvim.
          </p>
        </div>
      </section>

      <section className="login-form-panel">
        <div className="login-card">
          <h1>Entrar no sistema</h1>
          <p className="subtitle">
            Use seu e-mail corporativo para acessar o portal.
          </p>

          <form onSubmit={handleSubmit}>
            <div className="field" style={{ marginBottom: 20 }}>
              <label htmlFor="email">E-mail</label>
              <input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="seu.nome@grupoalvim.com.br"
                required
                autoComplete="email"
              />
            </div>

            <div className="field" style={{ marginBottom: 24 }}>
              <label htmlFor="senha">Senha</label>
              <input
                id="senha"
                type="password"
                value={senha}
                onChange={(e) => setSenha(e.target.value)}
                placeholder="••••••••"
                required
                autoComplete="current-password"
              />
            </div>

            {erro && <div className="alert alert-error">{erro}</div>}

            <button
              type="submit"
              className="btn btn-primary"
              style={{ width: '100%' }}
              disabled={loading}
            >
              {loading ? 'Entrando...' : 'Acessar portal'}
            </button>
          </form>
        </div>
      </section>
    </div>
  );
}
