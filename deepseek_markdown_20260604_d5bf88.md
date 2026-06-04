# Documento de Arquitetura – Portal de Manutenção Grupo Alvim

## 1. Visão Geral

O sistema é um **Portal de Manutenção** dividido em duas camadas (acesso + backend) e banco de dados PostgreSQL. Atende diferentes perfis de usuário com funcionalidades específicas para gestão de chamados, agendamentos, orçamentos, notificações e relatórios.

## 2. Perfis de Usuário

| Perfil        | Atribuições principais                                      |
|---------------|-------------------------------------------------------------|
| Administrador | Acesso total ao sistema                                     |
| Coordenador   | Aprova orçamentos                                           |
| Gerente       | Abre chamados                                               |
| Técnico       | Atende chamados e emite orçamentos                          |
| Solicitante   | Abre chamados (sem permissões de gestão)                    |

## 3. Camada de Acesso

- **App Mobile** (iOS/Android) – abertura e acompanhamento de chamados
- **Portal Web** (PC/notebook) – dashboard completo com todos os módulos

## 4. Módulos Funcionais

- **Chamados** – abertura, categorias, SLA e urgência
- **Agendamentos** – manutenção preventiva e corretiva
- **Orçamentos** – emissão, aprovação e vinculação com nota fiscal
- **Notificações** – push, e-mail, SMS (alertas de SLA)
- **Relatórios** – desempenho e SLA cumprido
- **Documentos** – anexos e notas fiscais
- **Usuários** – perfis, permissões e unidades
- **API REST / Backend** – integração entre camadas

## 5. Modelo de Dados (PostgreSQL)

### 5.1 Entidades e campos principais

| Entidade         | Campos principais (resumo)                                    |
|------------------|---------------------------------------------------------------|
| USUARIOS         | id, nome, email, senha_hash, perfil, unidade_id, ativo, criado_em |
| UNIDADES         | id, nome, endereco, responsavel                              |
| CATEGORIAS       | id, nome, sla_horas, urgencia_padrao                         |
| CHAMADOS         | id, titulo, descricao, status, urgencia, categoria_id, solicitante_id, tecnico_id, unidade_id, aberto_em, prazo_sla, fechado_em |
| AGENDAMENTOS     | id, chamado_id, tecnico_id, data_hora, observacoes, status   |
| ORCAMENTOS       | id, chamado_id, tecnico_id, valor_total, descricao_itens, status, enviado_em, aprovado_em, aprovador_id |
| NOTAS_FISCAIS    | id, orcamento_id, numero_nf, arquivo_url, valor, emitido_em  |
| NOTIFICACOES     | id, usuario_id, chamado_id, mensagem, tipo, lida, criado_em  |
| ANEXOS           | id, chamado_id, arquivo_url, nome_arquivo, criado_em         |

### 5.2 Relacionamentos principais

- Um **usuário** abre (`abre`) e atende (`atende`) chamados  
- Uma **unidade** localiza vários chamados  
- Uma **categoria** classifica vários chamados  
- Um **chamado** pode ter vários agendamentos, orçamentos, notificações e anexos  
- Um **orçamento** gera uma nota fiscal  
- Um **usuário** recebe notificações  

## 6. Observações técnicas

- O ERD prevê **SLA por categoria** (`sla_horas` + `urgencia_padrao`)  
- O campo `prazo_sla` em CHAMADOS é calculado a partir da abertura + SLA da categoria  
- Os orçamentos possuem fluxo de aprovação com `status` e `aprovador_id`  
- As notificações possuem campos de `tipo` (push, e-mail, SMS) e controle de leitura (`lida`)