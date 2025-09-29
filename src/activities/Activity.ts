import { Coordinates } from './Coordinates';

export interface Activity {
  id: number;
  title: string;
  url: string;
  description: string;
  start_date: Date | null;
  end_date: Date | null;
  image: string;
  coordinates: Coordinates;
  price: string;
  distance?: number;
}
