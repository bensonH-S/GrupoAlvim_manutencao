import { IsInt, IsOptional, IsString, IsEnum, MinLength } from 'class-validator';
import { UrgenciaChamado } from '@prisma/client';

export class CreateChamadoDto {
  @IsString()
  @MinLength(3)
  titulo: string;

  @IsString()
  @MinLength(10)
  descricao: string;

  @IsInt()
  categoriaId: number;

  @IsString()
  unidadeId: string;

  @IsOptional()
  @IsString()
  localDetalhe?: string;

  @IsOptional()
  @IsEnum(UrgenciaChamado)
  urgencia?: UrgenciaChamado;
}
