'use client';

import { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { apiGet } from '@/lib/api';
import { getToken, getUsuario, podeAbrirChamado } from '@/lib/auth';
import { STATUS_LABEL, URGENCIA_LABEL } from '@/lib/chamados';

type Chamado = {
  id: string;
  numero: number;
  titulo: string;
  status: string;
  urgencia: string;
  prazoSla: string;
  categoria?: { nome: string };
  unidade?: { nome: string };
  _count?: { anexos: number };
};

export default function DashboardPage() {
  const router = useRouter();
  const [chamados, setChamados] = useState<Chamado[]>([]);
  const [loading, setLoading] = useState(true);
  const [erro, setErro] = useState('');
  const usuario = getUsuario();
  const abreChamado = usuario ? podeAbrirChamado(usuario.perfil) : false;

  const stats = useMemo(() => {
    const abertos = chamados.filter((c) => c.status === 'aberto').length;
    const emAtendimento = chamados.filter(
      (c) => c.status === 'em_atendimento',
    ).length;
    const urgentes = chamados.filter((c) =>
      ['alta', 'critica'].includes(c.urgencia),
    ).length;
    return {
      total: chamados.length,
      abertos,
      emAtendimento,
      urgentes,
    };
  }, [chamados]);

  useEffect(() => {
    const token = getToken();
    if (!token) {
      router.replace('/');
      return;
    }
    apiGet<Chamado[]>('/chamados', token)
      .then(setChamados)
      .catch(() => setErro('Não foi possível carregar os chamados.'))
      .finally(() => setLoading(false));
  }, [router]);

  return (
    <>
      <div className="stats-grid">
        <div className="stat-card stat-card-accent">
          <div className="stat-value">{stats.total}</div>
          <div className="stat-label">Total de chamados</div>
        </div>
        <div className="stat-card">
          <div className="stat-value">{stats.abertos}</div>
          <div className="stat-label">Abertos</div>
        </div>
        <div className="stat-card">
          <div className="stat-value">{stats.emAtendimento}</div>
          <div className="stat-label">Em atendimento</div>
        </div>
        <div className="stat-card">
          <div className="stat-value">{stats.urgentes}</div>
          <div className="stat-label">Alta urgência</div>
        </div>
      </div>

      <section className="panel">
        <div className="panel-header">
          <h2>Chamados de manutenção</h2>
          {abreChamado && (
            <Link href="/dashboard/novo" className="btn btn-primary">
              + Abrir chamado
            </Link>
          )}
        </div>

        {loading && <p className="loading-text">Carregando chamados...</p>}
        {erro && (
          <div className="alert alert-error" style={{ margin: 24 }}>
            {erro}
          </div>
        )}

        {!loading && !erro && chamados.length === 0 && (
          <div className="empty-state">
            <div className="empty-state-icon">🔧</div>
            <h3>Nenhum chamado ainda</h3>
            <p>
              {abreChamado
                ? 'Registre o primeiro problema de manutenção para a equipe técnica atender.'
                : 'Os chamados abertos pelas unidades aparecerão aqui para seu acompanhamento.'}
            </p>
            {abreChamado && (
              <Link href="/dashboard/novo" className="btn btn-primary">
                Abrir primeiro chamado
              </Link>
            )}
          </div>
        )}

        {!loading && chamados.length > 0 && (
          <>
            <div className="chamado-cards">
              {chamados.map((c) => (
                <article key={c.id} className="chamado-card">
                  <div className="chamado-card-head">
                    <span className="chamado-id">#{c.numero}</span>
                    <span className={`badge badge-urgencia-${c.urgencia}`}>
                      {URGENCIA_LABEL[c.urgencia] ?? c.urgencia}
                    </span>
                  </div>
                  <h3 className="chamado-card-title">{c.titulo}</h3>
                  <p className="chamado-card-meta">
                    {c.categoria?.nome} · {c.unidade?.nome}
                    {c._count?.anexos ? ` · ${c._count.anexos} foto(s)` : ''}
                  </p>
                  <div className="chamado-card-tags">
                    <span className="badge badge-status">
                      {STATUS_LABEL[c.status] ?? c.status}
                    </span>
                    <span className="badge">
                      SLA{' '}
                      {new Date(c.prazoSla).toLocaleString('pt-BR', {
                        day: '2-digit',
                        month: '2-digit',
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </span>
                  </div>
                </article>
              ))}
            </div>
            <div className="table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Nº</th>
                    <th>Título</th>
                    <th>Categoria</th>
                    <th>Unidade</th>
                    <th>Urgência</th>
                    <th>Status</th>
                    <th>Prazo SLA</th>
                  </tr>
                </thead>
                <tbody>
                  {chamados.map((c) => (
                    <tr key={c.id}>
                      <td>
                        <span className="chamado-id">#{c.numero}</span>
                      </td>
                      <td>
                        <strong>{c.titulo}</strong>
                      </td>
                      <td>{c.categoria?.nome ?? '—'}</td>
                      <td>{c.unidade?.nome ?? '—'}</td>
                      <td>
                        <span
                          className={`badge badge-urgencia-${c.urgencia}`}
                        >
                          {URGENCIA_LABEL[c.urgencia] ?? c.urgencia}
                        </span>
                      </td>
                      <td>
                        <span className="badge badge-status">
                          {STATUS_LABEL[c.status] ?? c.status}
                        </span>
                      </td>
                      <td>
                        {new Date(c.prazoSla).toLocaleString('pt-BR', {
                          day: '2-digit',
                          month: '2-digit',
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </section>
    </>
  );
}
