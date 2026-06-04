import { PerfilUsuario } from '@prisma/client';

export interface JwtPayload {
  sub: string;
  email: string;
  perfil: PerfilUsuario;
  unidadeId: string | null;
}
