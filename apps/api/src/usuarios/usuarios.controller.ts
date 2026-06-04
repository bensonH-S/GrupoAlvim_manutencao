import { Controller, Get, UseGuards } from '@nestjs/common';
import { PerfilUsuario } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { RolesGuard } from '../common/guards/roles.guard';

@Controller('usuarios')
@UseGuards(JwtAuthGuard, RolesGuard)
export class UsuariosController {
  constructor(private prisma: PrismaService) {}

  @Get()
  @Roles(PerfilUsuario.administrador, PerfilUsuario.coordenador)
  listar() {
    return this.prisma.usuario.findMany({
      where: { ativo: true },
      select: {
        id: true,
        nome: true,
        email: true,
        perfil: true,
        unidadeId: true,
        unidade: { select: { nome: true } },
      },
      orderBy: { nome: 'asc' },
    });
  }
}
