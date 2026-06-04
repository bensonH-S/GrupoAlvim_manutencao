import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';
import { ChamadosService } from './chamados.service';
import { CreateChamadoDto } from './dto/create-chamado.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { JwtPayload } from '../auth/jwt-payload.interface';

@Controller('chamados')
@UseGuards(JwtAuthGuard)
export class ChamadosController {
  constructor(private chamadosService: ChamadosService) {}

  @Post()
  criar(@Body() dto: CreateChamadoDto, @CurrentUser() user: JwtPayload) {
    return this.chamadosService.criar(dto, user);
  }

  @Get()
  listar(@CurrentUser() user: JwtPayload) {
    return this.chamadosService.listar(user);
  }

  @Get(':id')
  buscar(@Param('id') id: string, @CurrentUser() user: JwtPayload) {
    return this.chamadosService.buscarPorId(id, user);
  }

  @Patch(':id/assumir')
  assumir(@Param('id') id: string, @CurrentUser() user: JwtPayload) {
    return this.chamadosService.assumir(id, user);
  }
}
