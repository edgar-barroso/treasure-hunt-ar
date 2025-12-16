import { ItemRepository } from '@/domain/repository/ItemRepository';
import { ItemNotFoundError } from '../../error/ItemNotFoundError';

export interface GetItemInput {
  id: string;
}

export interface GetItemOutput {
  id: string;
  name: string;
  description: string;
  latitude: number;
  longitude: number;
  collectedById?: string;
  collectedAt?: Date;
}

export class GetItem {
  constructor(private readonly itemRepository: ItemRepository) {}

  async execute({ id }: GetItemInput): Promise<GetItemOutput> {
    const item = await this.itemRepository.findById(id);
    if (!item) throw new ItemNotFoundError();
    return {
      id: item.getId(),
      name: item.getName() as string,
      description: item.getDescription() as string,
      latitude: item.getLatitude(),
      longitude: item.getLongitude(),
      collectedById: item.getCollectedById() || undefined,
      collectedAt: item.getCollectedAt() || undefined,
    };
  }
}
