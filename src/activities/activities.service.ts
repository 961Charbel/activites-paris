import { Injectable, OnModuleInit } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import type { Activity } from './Activity';
import { GetActivitiesQueryDto } from './dto/get-activities-query.dto';
import { Coordinates } from './Coordinates';
import { firstValueFrom, map, tap } from 'rxjs';

const defaultValue: Activity = {
  id: 0,
  title: '',
  url: '',
  description: '',
  start_date: null,
  end_date: null,
  image: '',
  coordinates: { long: 0, lat: 0 },
  price: '',
};

@Injectable()
export class ActivitiesService implements OnModuleInit {
  constructor(private readonly httpService: HttpService) {}
  private readonly storage: Map<number, Activity> = new Map();

  async onModuleInit() {
    await this.loadFromApi();
  }

  private async loadFromApi(): Promise<void> {
    await firstValueFrom(
      this.httpService
        .get(
          'https://data.opendatasoft.com/api/explore/v2.1/catalog/datasets/que-faire-a-paris-@parisdata/records?limit=100',
        )
        .pipe(
          map((res) => res.data.results),
          tap((records) => {
            records.forEach((activity) => {
              const mapped: Activity = {
                id: Number(activity.id),
                title: activity.title,
                url: activity.url,
                description: activity.description,
                start_date: activity.date_start
                  ? new Date(activity.date_start)
                  : null,
                end_date: activity.date_end
                  ? new Date(activity.date_end)
                  : null,
                image: activity.cover_url,
                coordinates: {
                  lat: activity.lat_lon?.lat,
                  long: activity.lat_lon?.lon,
                },
                price: activity.price_type,
              };
              this.storage.set(mapped.id, mapped);
            });
          }),
        ),
    );
  }

  getActivities(query: GetActivitiesQueryDto): Partial<Activity>[] {
    let result: Partial<Activity>[] = Array.from(this.storage.values());

    if (query.title?.trim()) {
      result = result.filter((activity) => {
        return activity.title
          ?.toLowerCase()
          .includes(query.title?.toLowerCase() || '');
      });
    }

    if (query.start_from) {
      const dateFrom = new Date(query.start_from);
      result = result.filter((activity) => {
        return activity.start_date && activity.start_date > dateFrom;
      });
    }

    if (query.start_to) {
      const dateTo = new Date(query.start_to);
      result = result.filter((activity) => {
        return activity.start_date && activity.start_date < dateTo;
      });
    }

    if (query.end_from) {
      const dateFrom = new Date(query.end_from);
      result = result.filter((activity) => {
        return activity.end_date && activity.end_date > dateFrom;
      });
    }

    if (query.end_to) {
      const dateTo = new Date(query.end_to);
      result = result.filter((activity) => {
        return activity.end_date && activity.end_date < dateTo;
      });
    }

    if (query.sort && query.sort_dir) {
      result.sort((a, b) => {
        const v1 = a[query.sort || ''];
        const v2 = b[query.sort || ''];
        const dir = query.sort_dir == 'asc' ? 1 : -1;

        if (typeof v1 == 'string') {
          return v1.localeCompare(v2) * dir;
        }

        return (v1 - v2) * dir;
      });
    }

    if (query.page && query.pageSize) {
      const startIndex: number = (query.page - 1) * query.pageSize;
      const endIndex: number = startIndex + query.pageSize;

      result = result.filter((activity, index) => {
        return index >= startIndex && index < endIndex;
      });
    }

    if (query.fields) {
      const requestedFields: string[] = query.fields.split(',');
      if (requestedFields.length > 0) {
        result = result.map((activity) => {
          const newActivity = { id: activity.id };
          requestedFields.forEach((field) => {
            newActivity[field] = activity[field];
          });

          return newActivity;
        });
      }
    }

    return result;
  }

  getNearestActivities(coordinates: Coordinates, count: number): Activity[] {
    let allActivities = Array.from(this.storage.values());

    allActivities = allActivities.map((activity) => {
      if (!activity.coordinates.long || !activity.coordinates.lat)
        return { ...activity, distance: Infinity };

      const long = coordinates.long - activity.coordinates.long;
      const lat = coordinates.lat - activity.coordinates.lat;
      return { ...activity, distance: Math.sqrt(long * long + lat * lat) };
    });

    allActivities.sort((a, b) => {
      return (a.distance ?? Infinity) - (b.distance ?? Infinity);
    });

    return allActivities.slice(0, count);
  }

  getActivity(id: number): Activity {
    const activity = this.storage.get(id);
    if (!activity) {
      throw new Error(`No activity with id = ${id} exists`);
    }
    return activity;
  }

  editActivity(id: number, data: Partial<Activity>): Activity {
    const current = this.getActivity(id);
    this.storage.set(id, { ...current, ...data, id: current.id });
    return this.getActivity(id);
  }

  createActivity(data: Partial<Activity>): Activity {
    const ids = Array.from(this.storage.keys());
    ids.sort((a, b) => b - a);

    let id = (ids[0] || 0) + 1;

    this.storage.set(id, { ...defaultValue, ...data, id });

    return this.getActivity(id);
  }

  deleteActivity(id: number): void {
    this.storage.delete(id);
  }
}
