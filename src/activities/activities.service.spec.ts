import { ActivitiesService } from './activities.service';
import type { Activity } from './Activity';

function mkActivity(partial: Partial<Activity>): Activity {
  return {
    id: 0,
    title: '',
    url: '',
    description: '',
    start_date: null,
    end_date: null,
    image: '',
    coordinates: { long: undefined as any, lat: undefined as any },
    price: '',
    ...partial,
  } as Activity;
}

describe('ActivitiesService', () => {
  let service: ActivitiesService;

  beforeEach(() => {
    service = new ActivitiesService();
    service.createActivity(
      mkActivity({
        id: 1,
        title: 'Morning Run',
        description: 'City park run',
        start_date: new Date('2025-01-01T09:00:00Z'),
        end_date: new Date('2025-01-01T10:00:00Z'),
        coordinates: { long: 35.5, lat: 33.9 },
        price: 'free',
        url: 'https://example.com/1',
        image: 'img1',
      }),
    );
    service.createActivity(
      mkActivity({
        id: 2,
        title: 'Evening Yoga',
        description: 'Sunset session',
        start_date: new Date('2025-03-10T17:00:00Z'),
        end_date: new Date('2025-03-10T18:00:00Z'),
        coordinates: { long: 35.6, lat: 33.95 },
        price: '$',
        url: 'https://example.com/2',
        image: 'img2',
      }),
    );
    service.createActivity(
      mkActivity({
        id: 3,
        title: 'Museum Visit',
        description: 'Art and history',
        start_date: new Date('2024-12-05T12:00:00Z'),
        end_date: new Date('2024-12-05T14:00:00Z'),
        coordinates: { long: 35.7, lat: 34.0 },
        price: '$$',
        url: 'https://example.com/3',
        image: 'img3',
      }),
    );
  });

  it('returns all activities by default', () => {
    const res = service.getActivities({});
    expect(res).toHaveLength(3);
  });

  it('filters by title substring (case-insensitive)', () => {
    const res = service.getActivities({ title: 'run' });
    expect(res.map((a) => a.title)).toEqual(['Morning Run']);
  });

  it('filters by start_from and start_to', () => {
    const res = service.getActivities({
      start_from: '2025-01-01T00:00:00Z',
      start_to: '2025-02-01T00:00:00Z',
    });
    expect(res.map((a) => a.id).sort()).toEqual([1]);
  });

  it('filters by end_from and end_to', () => {
    const res = service.getActivities({
      end_from: '2025-03-01T00:00:00Z',
      end_to: '2025-03-31T23:59:59Z',
    });
    expect(res.map((a) => a.id)).toEqual([2]);
  });

  it('sorts by title asc', () => {
    const res = service.getActivities({ sort: 'title', sort_dir: 'asc' });
    expect(res.map((a) => a.title)).toEqual([
      'Evening Yoga',
      'Morning Run',
      'Museum Visit',
    ]);
  });

  it('paginates results (page & pageSize)', () => {
    const res = service.getActivities({
      sort: 'id',
      sort_dir: 'asc',
      page: 2,
      pageSize: 2,
    });
    expect(res.map((a) => a.id)).toEqual([3]);
  });

  it('selects fields', () => {
    const res = service.getActivities({ fields: 'id,title' });
    for (const a of res) {
      expect(Object.keys(a).sort()).toEqual(['id', 'title']);
    }
  });

  it('finds 2 nearest activities', () => {
    const res = service.getNearestActivities({ long: 35.55, lat: 33.92 }, 2);
    expect(res.map((a) => a.id)).toEqual([1, 2]);
    expect(res[0].distance).toBeDefined();
    expect(res[1].distance).toBeDefined();
  });

  it('get then edit then create then delete roundtrip', () => {
    const created = service.createActivity(
      mkActivity({ title: 'New One', coordinates: { long: 36, lat: 34 } }),
    );
    expect(created.id).toBeGreaterThan(0);
    const fetched = service.getActivity(created.id);
    expect(fetched.title).toBe('New One');

    const edited = service.editActivity(created.id, { title: 'Updated' });
    expect(edited.title).toBe('Updated');

    service.deleteActivity(created.id);
    expect(() => service.getActivity(created.id)).toThrow(/No activity/);
  });
});
