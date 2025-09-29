import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  Put,
  Query,
} from '@nestjs/common';
import type { Activity } from './Activity';

import { ActivitiesService } from './activities.service';
import { GetActivitiesQueryDto } from './dto/get-activities-query.dto';

@Controller('activities')
export class ActivitiesController {
  constructor(private readonly activitiesService: ActivitiesService) {}

  @Get()
  getActivities(@Query() query: GetActivitiesQueryDto): Partial<Activity>[] {
    return this.activitiesService.getActivities(query);
  }

  @Get('nearest/:long/:lat/:count')
  getNearestActivities(
    @Param('lat') lat: number,
    @Param('long') long: number,
    @Param('count') count: number,
  ) {
    return this.activitiesService.getNearestActivities({ long, lat }, count);
  }

  @Get(':id')
  getActivity(@Param('id') id: string): Activity {
    return this.activitiesService.getActivity(Number(id));
  }

  @Put(':id')
  editActivity(
    @Param('id') id: string,
    @Body() data: Partial<Activity>,
  ): Activity {
    return this.activitiesService.editActivity(Number(id), data);
  }

  @Post()
  createActivity(@Body() data: Partial<Activity>): Activity {
    return this.activitiesService.createActivity(data);
  }

  @Delete(':id')
  deleteActivity(@Param('id') id: string): void {
    this.activitiesService.deleteActivity(Number(id));
  }
}
