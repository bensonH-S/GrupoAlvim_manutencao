import { Controller, Get, UseGuards } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller('unidades')
@UseGuards(JwtAuthGuard)
export class UnidadesController {
  constructor(private prisma: PrismaService) {}

  @Get()
  listar() {
    return this.prisma.unidade.findMany({
      where: { ativo: true },
      orderBy: { nome: 'asc' },
    });
  }
}
