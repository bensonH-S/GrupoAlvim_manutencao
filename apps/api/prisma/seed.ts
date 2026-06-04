import { PrismaClient, PerfilUsuario, UrgenciaChamado } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

const categorias = [
  { nome: 'Elétrico', slaHoras: 4, urgenciaPadrao: UrgenciaChamado.alta },
  { nome: 'Hidráulico', slaHoras: 6, urgenciaPadrao: UrgenciaChamado.media },
  { nome: 'Pintura', slaHoras: 48, urgenciaPadrao: UrgenciaChamado.baixa },
  { nome: 'Reforma', slaHoras: 72, urgenciaPadrao: UrgenciaChamado.baixa },
  { nome: 'Piso / revestimento', slaHoras: 48, urgenciaPadrao: UrgenciaChamado.media },
  { nome: 'Ar condicionado', slaHoras: 8, urgenciaPadrao: UrgenciaChamado.alta },
  { nome: 'Marcenaria', slaHoras: 24, urgenciaPadrao: UrgenciaChamado.media },
  { nome: 'Alvenaria', slaHoras: 24, urgenciaPadrao: UrgenciaChamado.media },
  { nome: 'Vidraçaria', slaHoras: 24, urgenciaPadrao: UrgenciaChamado.media },
  { nome: 'Limpeza / conservação', slaHoras: 12, urgenciaPadrao: UrgenciaChamado.baixa },
];

async function main() {
  const unidade = await prisma.unidade.upsert({
    where: { id: '00000000-0000-0000-0000-000000000001' },
    update: {},
    create: {
      id: '00000000-0000-0000-0000-000000000001',
      nome: 'Matriz Grupo Alvim',
      endereco: 'Endereço principal',
      responsavel: 'Administrador',
    },
  });

  for (const cat of categorias) {
    await prisma.categoria.upsert({
      where: { nome: cat.nome },
      update: { slaHoras: cat.slaHoras, urgenciaPadrao: cat.urgenciaPadrao },
      create: cat,
    });
  }

  const senhaPadrao = await bcrypt.hash('Alvim@2026', 10);

  const usuarios = [
    {
      email: 'admin@grupoalvim.com.br',
      nome: 'Administrador',
      perfil: PerfilUsuario.administrador,
    },
    {
      email: 'coordenador@grupoalvim.com.br',
      nome: 'Coordenador',
      perfil: PerfilUsuario.coordenador,
    },
    {
      email: 'gerente@grupoalvim.com.br',
      nome: 'Gerente',
      perfil: PerfilUsuario.gerente,
    },
    {
      email: 'tecnico@grupoalvim.com.br',
      nome: 'Técnico',
      perfil: PerfilUsuario.tecnico,
    },
  ];

  for (const u of usuarios) {
    await prisma.usuario.upsert({
      where: { email: u.email },
      update: {},
      create: {
        ...u,
        senhaHash: senhaPadrao,
        unidadeId: unidade.id,
      },
    });
  }

  console.log('Seed concluído.');
  console.log('Usuários de teste (senha: Alvim@2026):');
  usuarios.forEach((u) => console.log(`  - ${u.email} (${u.perfil})`));
}

main()
  .finally(() => prisma.$disconnect())
  .catch((e) => {
    console.error(e);
    process.exit(1);
  });
