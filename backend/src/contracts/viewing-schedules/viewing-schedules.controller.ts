import { Body, Controller, Get, Param, Post, UseGuards } from '@nestjs/common';
import { ViewingSchedulesService } from './viewing-schedules.service';
import { StaffGuard } from '../../auth/staff.guard';
import { StaffRoles } from '../../auth/staff-roles.decorator';

@Controller('contracts')
@UseGuards(StaffGuard)
@StaffRoles('sale')
export class ViewingSchedulesController {
  constructor(private readonly schedules: ViewingSchedulesService) {}

  @Get('schedules')
  getSchedules() {
    return this.schedules.getSchedules();
  }

  @Post('schedules')
  createSchedule(@Body() body: any) {
    return this.schedules.createSchedule(body);
  }

  @Post('schedules/:maLich/status')
  updateScheduleStatus(@Param('maLich') maLich: string, @Body() body: any) {
    return this.schedules.updateScheduleStatus(maLich, body);
  }
}
