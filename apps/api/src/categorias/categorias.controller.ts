import { Controller, Get, UseGuards } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller('categorias')
@UseGuards(JwtAuthGuard)
export class CategoriasController {
  constructor(private prisma: PrismaService) {}

  @Get()
  listar() {
    return this.prisma.categoria.findMany({
      where: { ativo: true },
      orderBy: { nome: 'asc' },
    });
  }
}
