import { Controller, Get } from '@nestjs/common';

@Controller('health')
export class HealthController {
  @Get()
  check() {
    return {
      status: 'ok',
      service: 'Grupo Alvim Portal de Manutenção API',
      timestamp: new Date().toISOString(),
    };
  }
}
