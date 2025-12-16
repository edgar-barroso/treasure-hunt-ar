import { UserRepository } from '@/domain/repository/UserRepository';
import { ItemRepository } from '@/domain/repository/ItemRepository';
import { UserNotFoundError } from '../../error/UserNotFoundError';

export interface GetUserInput {
  id: string;
}

export interface GetUserOutput {
  id: string;
  name: string;
  email: string;
  role: string;
  items: {id:string, name: string,description: string,latitude: number, longitude: number}[];
  photoUrl?: string;
}

export class GetUser {
  constructor(
    private readonly userRepository: UserRepository,
    private readonly itemRepository: ItemRepository,
  ) {}

  async execute({ id }: GetUserInput): Promise<GetUserOutput> {
    const user = await this.userRepository.findById(id);
    if (!user) throw new UserNotFoundError();
    
    const itemIds = user.getInventory();
    const items = await Promise.all(
      itemIds.map(async (itemId) => {
        const item = await this.itemRepository.findById(itemId);
        return {
          id: itemId,
          name: item?.getName() as string,
          description: item?.getDescription() as string,
          latitude: item?.getLatitude() as number,
          longitude: item?.getLongitude() as number,
        };
      })
    );
    
    return { id: user.getId(),   name: user.getName(), email: user.getEmail(), role: user.getRole(), items,photoUrl: user.getPhotoUrl() };
  }
}
