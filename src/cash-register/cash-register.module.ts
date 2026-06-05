import { Module } from '@nestjs/common';
import { PrismaModule } from '../prisma/prisma.module';
import { RegistersController } from './registers.controller';
import { RegistersService } from './registers.service';
import { ShiftsController } from './shifts.controller';
import { ShiftsService } from './shifts.service';

@Module({
  imports: [PrismaModule],
  controllers: [RegistersController, ShiftsController],
  providers: [RegistersService, ShiftsService],
})
export class CashRegisterModule {}
