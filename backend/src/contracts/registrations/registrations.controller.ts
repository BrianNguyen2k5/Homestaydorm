import {
  Body,
  Controller,
  Get,
  Param,
  Post,
  Put,
  UseGuards,
} from '@nestjs/common';
import { RegistrationsService } from './registrations.service';
import { StaffGuard } from '../../auth/staff.guard';
import { StaffRoles } from '../../auth/staff-roles.decorator';

@Controller('contracts')
@UseGuards(StaffGuard)
@StaffRoles('sale')
export class RegistrationsController {
  constructor(private readonly registrations: RegistrationsService) {}

  @Get('registrations')
  getRegistrations() {
    return this.registrations.getRegistrations();
  }

  @Post('registrations')
  createRegistration(@Body() body: any) {
    return this.registrations.createRegistration(body);
  }

  @Post('registrations/:maPhieuDK/status')
  updateRegistrationStatus(
    @Param('maPhieuDK') maPhieuDK: string,
    @Body() body: any,
  ) {
    return this.registrations.updateRegistrationStatus(maPhieuDK, body);
  }

  @Put('registrations/:maPhieuDK')
  updateRegistration(@Param('maPhieuDK') maPhieuDK: string, @Body() body: any) {
    return this.registrations.updateRegistration(maPhieuDK, body);
  }
}
