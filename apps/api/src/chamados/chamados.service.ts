import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PerfilUsuario, StatusChamado } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { CreateChamadoDto } from './dto/create-chamado.dto';
import { JwtPayload } from '../auth/jwt-payload.interface';

@Injectable()
export class ChamadosService {
  constructor(private prisma: PrismaService) {}

  private calcularPrazoSla(abertoEm: Date, slaHoras: number) {
    return new Date(abertoEm.getTime() + slaHoras * 60 * 60 * 1000);
  }

  private filtroPorPerfil(user: JwtPayload) {
    if (
      user.perfil === PerfilUsuario.administrador ||
      user.perfil === PerfilUsuario.coordenador
    ) {
      return {};
    }
    return { unidadeId: user.unidadeId ?? undefined };
  }

  async criar(dto: CreateChamadoDto, user: JwtPayload) {
    const perfisAbertura: PerfilUsuario[] = [
      PerfilUsuario.gerente,
      PerfilUsuario.coordenador,
      PerfilUsuario.administrador,
    ];
    if (!perfisAbertura.includes(user.perfil)) {
      throw new ForbiddenException('Seu perfil não pode abrir chamados');
    }

    const categoria = await this.prisma.categoria.findFirst({
      where: { id: dto.categoriaId, ativo: true },
    });
    if (!categoria) {
      throw new NotFoundException('Categoria não encontrada');
    }

    const abertoEm = new Date();
    const urgencia = dto.urgencia ?? categoria.urgenciaPadrao;
    const prazoSla = this.calcularPrazoSla(abertoEm, categoria.slaHoras);

    const unidadeId =
      user.perfil === PerfilUsuario.administrador ||
      user.perfil === PerfilUsuario.coordenador
        ? dto.unidadeId
        : (user.unidadeId ?? dto.unidadeId);

    const chamado = await this.prisma.chamado.create({
      data: {
        titulo: dto.titulo,
        descricao: dto.descricao,
        urgencia,
        categoriaId: dto.categoriaId,
        solicitanteId: user.sub,
        unidadeId,
        localDetalhe: dto.localDetalhe,
        abertoEm,
        prazoSla,
        historico: {
          create: {
            statusNovo: StatusChamado.aberto,
            usuarioId: user.sub,
            observacao: 'Chamado aberto',
          },
        },
      },
      include: {
        categoria: true,
        unidade: true,
        solicitante: { select: { id: true, nome: true, email: true } },
      },
    });

    return chamado;
  }

  async listar(user: JwtPayload) {
    const where = this.filtroPorPerfil(user);

    return this.prisma.chamado.findMany({
      where,
      orderBy: [{ urgencia: 'desc' }, { prazoSla: 'asc' }],
      select: {
        id: true,
        numero: true,
        titulo: true,
        status: true,
        urgencia: true,
        prazoSla: true,
        abertoEm: true,
        categoria: { select: { nome: true } },
        unidade: { select: { nome: true } },
        _count: { select: { anexos: true } },
      },
    });
  }

  async buscarPorId(id: string, user: JwtPayload) {
    const chamado = await this.prisma.chamado.findUnique({
      where: { id },
      include: {
        categoria: true,
        unidade: true,
        solicitante: { select: { id: true, nome: true, email: true } },
        tecnico: { select: { id: true, nome: true, email: true } },
        orcamentos: { include: { itens: true, notaFiscal: true } },
        agendamentos: true,
        anexos: true,
      },
    });

    if (!chamado) {
      throw new NotFoundException('Chamado não encontrado');
    }

    const filtro = this.filtroPorPerfil(user);
    if (
      'unidadeId' in filtro &&
      filtro.unidadeId &&
      chamado.unidadeId !== filtro.unidadeId
    ) {
      throw new ForbiddenException('Acesso negado a este chamado');
    }

    return chamado;
  }

  async assumir(id: string, user: JwtPayload) {
    if (user.perfil !== PerfilUsuario.tecnico) {
      throw new ForbiddenException('Apenas técnicos podem assumir chamados');
    }

    const chamado = await this.buscarPorId(id, user);

    return this.prisma.chamado.update({
      where: { id: chamado.id },
      data: {
        tecnicoId: user.sub,
        status: StatusChamado.em_atendimento,
        historico: {
          create: {
            statusAnterior: chamado.status,
            statusNovo: StatusChamado.em_atendimento,
            usuarioId: user.sub,
            observacao: 'Técnico assumiu o chamado',
          },
        },
      },
      include: { categoria: true, tecnico: { select: { id: true, nome: true } } },
    });
  }
}
