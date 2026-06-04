import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { JwtPayload } from '../auth/jwt-payload.interface';
import * as fs from 'fs';
import * as path from 'path';
import { randomUUID } from 'crypto';

const UPLOAD_ROOT = path.join(process.cwd(), 'uploads', 'chamados');
const MAX_FILES = 10;
const MAX_SIZE = 8 * 1024 * 1024; // 8 MB por arquivo

@Injectable()
export class AnexosService {
  constructor(private prisma: PrismaService) {}

  async salvarFotos(
    chamadoId: string,
    files: Express.Multer.File[],
    user: JwtPayload,
  ) {
    if (!files?.length) {
      throw new ForbiddenException('Envie pelo menos uma foto');
    }
    if (files.length > MAX_FILES) {
      throw new ForbiddenException(`Máximo de ${MAX_FILES} fotos por chamado`);
    }

    const chamado = await this.prisma.chamado.findUnique({
      where: { id: chamadoId },
      select: { id: true, solicitanteId: true, unidadeId: true },
    });
    if (!chamado) {
      throw new NotFoundException('Chamado não encontrado');
    }

    const dir = path.join(UPLOAD_ROOT, chamadoId);
    fs.mkdirSync(dir, { recursive: true });

    const anexos = [];

    for (const file of files) {
      if (file.size > MAX_SIZE) {
        throw new ForbiddenException(
          `Arquivo ${file.originalname} excede 8 MB`,
        );
      }
      const ext = path.extname(file.originalname) || '.jpg';
      const nomeArquivo = `${randomUUID()}${ext}`;
      const destino = path.join(dir, nomeArquivo);
      fs.writeFileSync(destino, file.buffer);

      const arquivoUrl = `/api/uploads/chamados/${chamadoId}/${nomeArquivo}`;
      const anexo = await this.prisma.anexo.create({
        data: {
          chamadoId,
          usuarioId: user.sub,
          nomeArquivo: file.originalname || nomeArquivo,
          arquivoUrl,
          tipoMime: file.mimetype,
        },
      });
      anexos.push(anexo);
    }

    return anexos;
  }
}
