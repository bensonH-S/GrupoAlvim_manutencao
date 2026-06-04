'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { apiGet, apiPost, apiUploadFotos } from '@/lib/api';
import { getToken, getUsuario, podeAbrirChamado } from '@/lib/auth';
import { cacheGet, cacheSet, CACHE_FORMULARIO } from '@/lib/cache';
import { PhotoUploader, FotoPreview } from '@/components/PhotoUploader';
import { FormSkeleton } from '@/components/FormSkeleton';

type Categoria = {
  id: number;
  nome: string;
  slaHoras: number;
  urgenciaPadrao: string;
};

type Unidade = { id: string; nome: string };

type FormularioCatalogo = {
  categorias: Categoria[];
  unidades: Unidade[];
  unidadePadraoId: string | null;
};

const URGENCIAS = [
  { value: '', label: 'Padrão da categoria' },
  { value: 'baixa', label: 'Baixa' },
  { value: 'media', label: 'Média' },
  { value: 'alta', label: 'Alta' },
  { value: 'critica', label: 'Crítica' },
];

export default function NovoChamadoPage() {
  const router = useRouter();
  const [usuario, setUsuario] = useState(
    () => (typeof window !== 'undefined' ? getUsuario() : null),
  );
  const [categorias, setCategorias] = useState<Categoria[]>([]);
  const [unidades, setUnidades] = useState<Unidade[]>([]);
  const [loading, setLoading] = useState(true);
  const [salvando, setSalvando] = useState(false);
  const [erro, setErro] = useState('');
  const [fotos, setFotos] = useState<FotoPreview[]>([]);

  const [titulo, setTitulo] = useState('');
  const [descricao, setDescricao] = useState('');
  const [categoriaId, setCategoriaId] = useState('');
  const [unidadeId, setUnidadeId] = useState('');
  const [localDetalhe, setLocalDetalhe] = useState('');
  const [urgencia, setUrgencia] = useState('');

  const adminOuCoord =
    usuario?.perfil === 'administrador' || usuario?.perfil === 'coordenador';

  useEffect(() => {
    const u = getUsuario();
    setUsuario(u);
    const token = getToken();
    if (!token || !u) {
      router.replace('/');
      return;
    }
    if (!podeAbrirChamado(u.perfil)) {
      router.replace('/dashboard');
      return;
    }

    const cached = cacheGet<FormularioCatalogo>(CACHE_FORMULARIO);
    if (cached) {
      aplicarCatalogo(cached);
      setLoading(false);
    }

    apiGet<FormularioCatalogo>('/catalogo/formulario-chamado', token)
      .then((data) => {
        cacheSet(CACHE_FORMULARIO, data);
        aplicarCatalogo(data);
      })
      .catch(() => {
        if (!cached) {
          setErro('Não foi possível carregar o formulário. Verifique a conexão.');
        }
      })
      .finally(() => setLoading(false));

    function aplicarCatalogo(data: FormularioCatalogo) {
      setCategorias(data.categorias);
      setUnidades(data.unidades);
      if (data.unidadePadraoId) setUnidadeId(data.unidadePadraoId);
      setCategoriaId((prev) =>
        prev || (data.categorias[0] ? String(data.categorias[0].id) : ''),
      );
    }
  }, [router]);

  const categoriaSel = categorias.find((c) => c.id === Number(categoriaId));

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErro('');
    const token = getToken();
    if (!token || !usuario) return;

    if (fotos.length === 0) {
      setErro('Adicione pelo menos uma foto do problema.');
      return;
    }
    if (!titulo.trim() || descricao.trim().length < 10) {
      setErro('Preencha o título e uma descrição com pelo menos 10 caracteres.');
      return;
    }
    if (!categoriaId || !unidadeId) {
      setErro('Selecione categoria e unidade.');
      return;
    }

    setSalvando(true);
    try {
      const chamado = await apiPost<{ id: string }>('/chamados', token, {
        titulo: titulo.trim(),
        descricao: descricao.trim(),
        categoriaId: Number(categoriaId),
        unidadeId,
        localDetalhe: localDetalhe.trim() || undefined,
        urgencia: urgencia || undefined,
      });

      await apiUploadFotos(
        chamado.id,
        token,
        fotos.map((f) => f.file),
      );

      fotos.forEach((f) => URL.revokeObjectURL(f.url));
      router.push('/dashboard');
    } catch (err) {
      setErro(err instanceof Error ? err.message : 'Erro ao abrir chamado');
    } finally {
      setSalvando(false);
    }
  }

  if (loading && categorias.length === 0) {
    return (
      <section className="panel form-panel mobile-form">
        <FormSkeleton />
      </section>
    );
  }

  return (
    <section className="panel form-panel mobile-form">
      <form onSubmit={handleSubmit} className="mobile-form-inner">
        <div className="form-section form-section-photos">
          <h3 className="form-section-title">Fotos do problema *</h3>
          <PhotoUploader fotos={fotos} onChange={setFotos} max={10} />
        </div>

        <div className="form-section">
          <h3 className="form-section-title">Dados do chamado</h3>

          {categoriaSel && (
            <div className="alert alert-info alert-compact">
              <strong>{categoriaSel.nome}</strong> — SLA {categoriaSel.slaHoras}h
            </div>
          )}

          <div className="form-stack">
            <div className="field">
              <label htmlFor="titulo">Título *</label>
              <input
                id="titulo"
                value={titulo}
                onChange={(e) => setTitulo(e.target.value)}
                placeholder="Ex.: Vazamento no banheiro"
                required
                minLength={3}
                autoComplete="off"
              />
            </div>

            <div className="field">
              <label htmlFor="categoria">Categoria *</label>
              <select
                id="categoria"
                value={categoriaId}
                onChange={(e) => setCategoriaId(e.target.value)}
                required
              >
                {categorias.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.nome} — {c.slaHoras}h
                  </option>
                ))}
              </select>
            </div>

            <div className="field">
              <label htmlFor="urgencia">Urgência</label>
              <select
                id="urgencia"
                value={urgencia}
                onChange={(e) => setUrgencia(e.target.value)}
              >
                {URGENCIAS.map((u) => (
                  <option key={u.value || 'padrao'} value={u.value}>
                    {u.label}
                  </option>
                ))}
              </select>
            </div>

            {adminOuCoord ? (
              <div className="field">
                <label htmlFor="unidade">Unidade *</label>
                <select
                  id="unidade"
                  value={unidadeId}
                  onChange={(e) => setUnidadeId(e.target.value)}
                  required
                >
                  <option value="">Selecione...</option>
                  {unidades.map((u) => (
                    <option key={u.id} value={u.id}>
                      {u.nome}
                    </option>
                  ))}
                </select>
              </div>
            ) : (
              <div className="field">
                <label>Unidade</label>
                <input
                  value={
                    unidades.find((u) => u.id === unidadeId)?.nome ||
                    usuario?.unidade?.nome ||
                    'Sua unidade'
                  }
                  disabled
                />
              </div>
            )}

            <div className="field">
              <label htmlFor="local">Local / detalhe</label>
              <input
                id="local"
                value={localDetalhe}
                onChange={(e) => setLocalDetalhe(e.target.value)}
                placeholder="Sala, andar, equipamento..."
              />
            </div>

            <div className="field">
              <label htmlFor="descricao">Descrição *</label>
              <textarea
                id="descricao"
                value={descricao}
                onChange={(e) => setDescricao(e.target.value)}
                placeholder="O que aconteceu, desde quando, impacto..."
                required
                minLength={10}
                rows={4}
              />
            </div>
          </div>
        </div>

        {erro && <div className="alert alert-error">{erro}</div>}

        <div className="form-footer-sticky">
          <Link href="/dashboard" className="btn btn-secondary">
            Cancelar
          </Link>
          <button type="submit" className="btn btn-primary" disabled={salvando}>
            {salvando ? 'Enviando...' : 'Abrir chamado'}
          </button>
        </div>
      </form>
    </section>
  );
}
