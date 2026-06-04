import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { PrismaModule } from './prisma/prisma.module';
import { AuthModule } from './auth/auth.module';
import { UsuariosModule } from './usuarios/usuarios.module';
import { UnidadesModule } from './unidades/unidades.module';
import { CategoriasModule } from './categorias/categorias.module';
import { ChamadosModule } from './chamados/chamados.module';
import { CatalogoModule } from './catalogo/catalogo.module';
import { AnexosModule } from './anexos/anexos.module';
import { HealthController } from './health.controller';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    PrismaModule,
    AuthModule,
    UsuariosModule,
    UnidadesModule,
    CategoriasModule,
    CatalogoModule,
    ChamadosModule,
    AnexosModule,
  ],
  controllers: [HealthController],
})
export class AppModule {}
