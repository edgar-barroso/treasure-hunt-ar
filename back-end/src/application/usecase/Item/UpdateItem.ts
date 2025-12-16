import { ItemRepository } from '@/domain/repository/ItemRepository';
import { ItemNotFoundError } from '../../error/ItemNotFoundError';

export interface UpdateItemInput {
  id: string;
  name?: string;
  description?: string;
  latitude?: number;
  longitude?: number;
}

export interface UpdateItemOutput {
  id: string;
  name: string;
  description: string;
  latitude: number;
  longitude: number;
}

export class UpdateItem {
  constructor(private readonly itemRepository: ItemRepository) {}

  async execute({
    id,
    name,
    description,
    latitude,
    longitude,
  }: UpdateItemInput): Promise<UpdateItemOutput> {
    const item = await this.itemRepository.findById(id);
    if (!item) throw new ItemNotFoundError();

    if (name) item.setName(name);
    if (description) item.setDescription(description);
    if (latitude !== undefined && longitude !== undefined) {
      item.setCoordinates(latitude, longitude);
    }

    const updatedItem = await this.itemRepository.update(item);

    return {
      id: updatedItem.getId(),
      name: updatedItem.getName() as string,
      description: updatedItem.getDescription() as string,
      latitude: updatedItem.getLatitude(),
      longitude: updatedItem.getLongitude(),
    };
  }
}
