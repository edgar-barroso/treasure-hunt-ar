import { Item } from '@/domain/entity/Item';
import { ItemRepository } from '@/domain/repository/ItemRepository';

export interface CreateItemInput {
  name: string;
  description: string;
  latitude: number;
  longitude: number;
}

export interface CreateItemOutput {
  id: string;
  name: string;
  description: string;
  latitude: number;
  longitude: number;
}

export class CreateItem {
  constructor(private readonly itemRepository: ItemRepository) {}

  async execute({
    name,
    description,
    latitude,
    longitude,
  }: CreateItemInput): Promise<CreateItemOutput> {
    const item = await this.itemRepository.create(
      Item.create({ name, description, latitude, longitude }),
    );

    return {
      id: item.getId(),
      name: item.getName() as string,
      description: item.getDescription() as string,
      latitude: item.getLatitude(),
      longitude: item.getLongitude(),
    };
  }
}
