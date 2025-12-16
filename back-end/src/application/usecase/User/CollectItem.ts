import { ItemAlreadyCollectedError } from '@/application/error/ItemAlreadyCollectedError';
import { ItemNotFoundError } from '@/application/error/ItemNotFoundError';
import { TooFarFromItemError } from '@/application/error/TooFarFromItemError';
import { UserNotFoundError } from '@/application/error/UserNotFoundError';
import { ItemRepository } from '@/domain/repository/ItemRepository';
import { UserRepository } from '@/domain/repository/UserRepository';
import { TransactionManager } from '@/domain/repository/TransactionManager';

export interface CollectItemInput {
  userId: string;
  itemId: string;
  userLatitude: number;
  userLongitude: number;
}

export interface CollectItemOutput {
  itemId: string;
  itemName: string;
  collectedAt: Date;
  userId: string;
}

export class CollectItem {
  private readonly MAX_COLLECTION_DISTANCE_METERS = 50; // 50 metros

  constructor(
    private readonly userRepository: UserRepository,
    private readonly itemRepository: ItemRepository,
    private readonly transactionManager: TransactionManager,
  ) {}

  async execute({
    userId,
    itemId,
    userLatitude,
    userLongitude,
  }: CollectItemInput): Promise<CollectItemOutput> {
    const result = await this.transactionManager.runInTransaction(
      async (tx) => {
        const user = await this.userRepository.findById(userId, tx);
        if (!user) throw new UserNotFoundError();

        const item = await this.itemRepository.findById(itemId, tx);
        if (!item) throw new ItemNotFoundError();

        if (item.isCollected()) {
          throw new ItemAlreadyCollectedError();
        }

        // Validar se o usuário está próximo o suficiente do item
        const distance = this.calculateDistance(
          userLatitude,
          userLongitude,
          item.getLatitude(),
          item.getLongitude(),
        );

        if (distance > this.MAX_COLLECTION_DISTANCE_METERS) {
          throw new TooFarFromItemError(
            distance,
            this.MAX_COLLECTION_DISTANCE_METERS,
          );
        }

        item.collect(userId);
        user.addItemToInventory(item.getId());

        // Ambas operações dentro da mesma transação
        await this.itemRepository.update(item, tx);
        await this.userRepository.update(user, tx);

        return {
          itemId: item.getId(),
          itemName: item.getName() as string,
          collectedAt: item.getCollectedAt()!,
          userId: user.getId(),
        };
      },
    );

    return result;
  }

  /**
   * Calcula a distância entre duas coordenadas usando a fórmula de Haversine
   * @returns Distância em metros
   */
  private calculateDistance(
    lat1: number,
    lon1: number,
    lat2: number,
    lon2: number,
  ): number {
    const R = 6371e3; // Raio da Terra em metros
    const φ1 = (lat1 * Math.PI) / 180; // φ, λ em radianos
    const φ2 = (lat2 * Math.PI) / 180;
    const Δφ = ((lat2 - lat1) * Math.PI) / 180;
    const Δλ = ((lon2 - lon1) * Math.PI) / 180;

    const a =
      Math.sin(Δφ / 2) * Math.sin(Δφ / 2) +
      Math.cos(φ1) * Math.cos(φ2) * Math.sin(Δλ / 2) * Math.sin(Δλ / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

    return R * c; // Distância em metros
  }
}
