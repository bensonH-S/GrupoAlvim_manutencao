export type UsuarioSessao = {
  id: string;
  nome: string;
  email: string;
  perfil: string;
  unidadeId: string | null;
  unidade?: { id: string; nome: string } | null;
};

const PERFIS_ABREM_CHAMADO = ['gerente', 'coordenador', 'administrador'];

export function getToken(): string | null {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem('token');
}

export function getUsuario(): UsuarioSessao | null {
  if (typeof window === 'undefined') return null;
  const raw = localStorage.getItem('usuario');
  if (!raw) return null;
  try {
    return JSON.parse(raw) as UsuarioSessao;
  } catch {
    return null;
  }
}

export function podeAbrirChamado(perfil: string) {
  return PERFIS_ABREM_CHAMADO.includes(perfil);
}

export function logout() {
  localStorage.removeItem('token');
  localStorage.removeItem('usuario');
}
