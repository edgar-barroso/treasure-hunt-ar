import { env } from '@/env';
import { ItemDAO } from '../dao/ItemDAO';

export interface FetchNearbyItemsInput {
  latitude: number;
  longitude: number;
}

export interface FetchNearbyItemsOutput {
  items: {
    id: string;
    name: string;
    description: string;
    latitude: number;
    longitude: number;
  }[];
}

export class FetchNearbyItems {
  constructor(private readonly itemDAO: ItemDAO) {}

  async execute({
    latitude,
    longitude,
  }: FetchNearbyItemsInput): Promise<FetchNearbyItemsOutput> {
    const items = await this.itemDAO.findByCoordinate(
      latitude,
      longitude,
      env.ITEM_FETCH_RADIUS_IN_METERS,
    );

    return { items };
  }
}
