import { Controller, Get, UseGuards } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { JwtPayload } from '../auth/jwt-payload.interface';

/** Um único request para o formulário mobile (categorias + unidades). */
@Controller('catalogo')
@UseGuards(JwtAuthGuard)
export class CatalogoController {
  constructor(private prisma: PrismaService) {}

  @Get('formulario-chamado')
  async formularioChamado(@CurrentUser() user: JwtPayload) {
    const [categorias, unidades] = await Promise.all([
      this.prisma.categoria.findMany({
        where: { ativo: true },
        select: { id: true, nome: true, slaHoras: true, urgenciaPadrao: true },
        orderBy: { nome: 'asc' },
      }),
      this.prisma.unidade.findMany({
        where: { ativo: true },
        select: { id: true, nome: true },
        orderBy: { nome: 'asc' },
      }),
    ]);

    return {
      categorias,
      unidades,
      unidadePadraoId: user.unidadeId,
    };
  }
}
