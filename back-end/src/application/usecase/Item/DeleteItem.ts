import { ItemRepository } from '@/domain/repository/ItemRepository';
import { ItemNotFoundError } from '../../error/ItemNotFoundError';

export interface DeleteItemInput {
  id: string;
}

export interface DeleteItemOutput {
  id: string;
  name: string;
  description: string;
  latitude: number;
  longitude: number;
}

export class DeleteItem {
  constructor(private readonly itemRepository: ItemRepository) {}

  async execute({ id }: DeleteItemInput): Promise<DeleteItemOutput> {
    const item = await this.itemRepository.findById(id);
    if (!item) throw new ItemNotFoundError();
    const deletedItem = await this.itemRepository.delete(item);
    return {
      id: deletedItem.getId(),
      name: deletedItem.getName() as string,
      description: deletedItem.getDescription() as string,
      latitude: deletedItem.getLatitude(),
      longitude: deletedItem.getLongitude(),
    };
  }
}
