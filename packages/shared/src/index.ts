export enum PerfilUsuario {
  ADMINISTRADOR = 'administrador',
  COORDENADOR = 'coordenador',
  GERENTE = 'gerente',
  TECNICO = 'tecnico',
}

export enum UrgenciaChamado {
  BAIXA = 'baixa',
  MEDIA = 'media',
  ALTA = 'alta',
  CRITICA = 'critica',
}

export enum StatusChamado {
  ABERTO = 'aberto',
  EM_ATENDIMENTO = 'em_atendimento',
  AGUARDANDO_ORCAMENTO = 'aguardando_orcamento',
  ORCAMENTO_PENDENTE = 'orcamento_pendente',
  ORCAMENTO_APROVADO = 'orcamento_aprovado',
  AGUARDANDO_NF = 'aguardando_nf',
  AGENDADO = 'agendado',
  CONCLUIDO = 'concluido',
  CANCELADO = 'cancelado',
}

export const APP_NAME = 'Grupo Alvim Portal de Manutenção';
