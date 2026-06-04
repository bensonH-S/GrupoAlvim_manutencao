# Grupo Alvim Portal de Manutenção

Sistema de gestão de chamados de manutenção (mobile + portal web + API).

## Estrutura

```
apps/api      → NestJS + Prisma + PostgreSQL (porta 5000)
apps/web      → Next.js portal (porta 3000)
packages/shared → tipos compartilhados
```

## Banco de dados (nuvem VPS)

| Variável   | Valor sugerido        |
|-----------|------------------------|
| DB_NAME   | `alvim_manutencao`     |
| DB_PORT   | `5432`                 |
| PORT API  | `5000`                 |

1. Copie `apps/api/.env` a partir de `.env.example` (na raiz) e preencha `DB_*`.
2. A `DATABASE_URL` é montada assim:
   `postgresql://USER:PASS@HOST:PORT/DB_NAME`

## Primeira instalação

```bash
npm install
npm run db:setup
```

Isso cria o banco na VPS (se não existir), aplica migrations e roda o seed.

## Desenvolvimento

Na **raiz do projeto**, um único comando sobe API e portal:

```bash
npm run dev
```

- API: http://localhost:5000/api/health  
- Portal: http://localhost:3000  

Para produção (após `npm run build`):

```bash
npm run start
```

## Usuários de teste (após seed)

Senha padrão: `Alvim@2026`

| E-mail | Perfil |
|--------|--------|
| admin@grupoalvim.com.br | administrador |
| coordenador@grupoalvim.com.br | coordenador |
| gerente@grupoalvim.com.br | gerente |
| tecnico@grupoalvim.com.br | tecnico |

## Segurança

- **Nunca** commite `apps/api/.env` (já está no `.gitignore`).
- Troque a senha do banco e o `JWT_SECRET` em produção.
- Abra a porta **5432** na VPS apenas para IPs confiáveis (ou use VPN/SSH tunnel).

## Próximos passos

- App mobile (React Native / Expo)
- Módulos orçamento, NF, agendamento e notificações push
