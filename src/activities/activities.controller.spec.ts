import { Test, TestingModule } from '@nestjs/testing';
import { ActivitiesController } from './activities.controller';
import { ActivitiesService } from './activities.service';
import type { Activity } from './Activity';

describe('ActivitiesController', () => {
  let controller: ActivitiesController;
  let service: jest.Mocked<ActivitiesService>;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [ActivitiesController],
      providers: [
        {
          provide: ActivitiesService,
          useValue: {
            getActivities: jest.fn(),
            getNearestActivities: jest.fn(),
            getActivity: jest.fn(),
            editActivity: jest.fn(),
            createActivity: jest.fn(),
            deleteActivity: jest.fn(),
          },
        },
      ],
    }).compile();

    controller = module.get<ActivitiesController>(ActivitiesController);
    service = module.get(ActivitiesService) as jest.Mocked<ActivitiesService>;
  });

  it('calls getActivities with the query object', () => {
    const q = { title: 'run', page: 1, pageSize: 10 };
    service.getActivities.mockReturnValue([
      { id: 1, title: 'Morning Run' } as Partial<Activity>,
    ]);
    const res = controller.getActivities(q as any);
    expect(service.getActivities).toHaveBeenCalledWith(q);
    expect(res).toEqual([{ id: 1, title: 'Morning Run' }]);
  });

  it('calls getActivity with id', () => {
    const activity = { id: 7, title: 'X' } as Activity;
    service.getActivity.mockReturnValue(activity);
    const res = controller.getActivity('7');
    expect(service.getActivity).toHaveBeenCalledWith(7);
    expect(res).toBe(activity);
  });

  it('calls editActivity with id and body', () => {
    const edited = { id: 3, title: 'Edited' } as Activity;
    service.editActivity.mockReturnValue(edited);
    const res = controller.editActivity('3', { title: 'Edited' });
    expect(service.editActivity).toHaveBeenCalledWith(3, { title: 'Edited' });
    expect(res).toBe(edited);
  });

  it('calls createActivity with body', () => {
    const created = { id: 10, title: 'New' } as Activity;
    service.createActivity.mockReturnValue(created);
    const res = controller.createActivity({ title: 'New' });
    expect(service.createActivity).toHaveBeenCalledWith({ title: 'New' });
    expect(res).toBe(created);
  });

  it('calls deleteActivity with numeric id', () => {
    controller.deleteActivity('5');
    expect(service.deleteActivity).toHaveBeenCalledWith(5);
  });

  it('calls getNearestActivities with the given coordinates and count', () => {
    service.getNearestActivities.mockReturnValue([] as Activity[]);
    controller.getNearestActivities(33.9, 35.6, 2 as any);
    expect(service.getNearestActivities).toHaveBeenCalledWith(
      { long: 35.6, lat: 33.9 },
      2,
    );
  });
});
