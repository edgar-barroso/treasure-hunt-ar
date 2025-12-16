import { ItemNotFoundError } from '@/application/error/ItemNotFoundError';
import { UserNotFoundError } from '@/application/error/UserNotFoundError';
import {
  CollectItem,
  CollectItemInput,
} from '@/application/usecase/User/CollectItem';
import { Item } from '@/domain/entity/Item';
import { User } from '@/domain/entity/User';
import { ItemRepository } from '@/domain/repository/ItemRepository';
import { UserRepository } from '@/domain/repository/UserRepository';
import { TransactionManager } from '@/domain/repository/TransactionManager';
import { InMemoryItemRepository } from '@/infra/repository/InMemory/InMemoryItemRepository';
import { InMemoryUserRepository } from '@/infra/repository/InMemory/InMemoryUserRepository';
import { InMemoryTransactionManager } from '@/infra/repository/InMemory/InMemoryTransactionManager';

let sut: CollectItem;
let userRepository: UserRepository;
let itemRepository: ItemRepository;
let transactionManager: TransactionManager;
let existingUser: User;
let availableItem: Item;

beforeEach(async () => {
  userRepository = new InMemoryUserRepository();
  itemRepository = new InMemoryItemRepository();
  transactionManager = InMemoryTransactionManager.getInstance();
  sut = new CollectItem(userRepository, itemRepository, transactionManager);

  existingUser = await userRepository.create(
    User.create({
      name: 'John Doe',
      email: 'johndoe@gmail.com',
      password: 'password123',
    }),
  );

  availableItem = await itemRepository.create(
    Item.create({
      name: 'Espada Lendária',
      description: 'Uma espada poderosa encontrada na dungeon',
    }),
  );
});

describe('CollectItem', () => {
  test('Deve ser possível coletar um item', async () => {
    const input: CollectItemInput = {
      userId: existingUser.getId(),
      itemId: availableItem.getId(),
      userLatitude: availableItem.getLatitude(),
      userLongitude: availableItem.getLongitude(),
    };

    const output = await sut.execute(input);

    expect(output).toMatchObject({
      itemId: availableItem.getId(),
      itemName: availableItem.getName(),
      userId: existingUser.getId(),
    });
    expect(output.collectedAt).toBeInstanceOf(Date);

    // Verifica se o item foi marcado como coletado
    const item = await itemRepository.findById(availableItem.getId());
    expect(item?.isCollected()).toBe(true);
    expect(item?.getCollectedBy()).toBe(existingUser.getId());

    // Verifica se o item foi adicionado ao inventário do usuário
    const user = await userRepository.findById(existingUser.getId());
    expect(user?.hasItemInInventory(availableItem.getId())).toBe(true);
    expect(user?.getInventoryCount()).toBe(1);
  });

  test('Deve lançar erro ao coletar item com usuário inexistente', async () => {
    const input: CollectItemInput = {
      userId: 'non-existent-user',
      itemId: availableItem.getId(),
      userLatitude: availableItem.getLatitude(),
      userLongitude: availableItem.getLongitude(),
    };

    await expect(sut.execute(input)).rejects.toThrow(UserNotFoundError);
  });

  test('Deve lançar erro ao coletar item inexistente', async () => {
    const input: CollectItemInput = {
      userId: existingUser.getId(),
      itemId: 'non-existent-item',
      userLatitude: 0,
      userLongitude: 0,
    };

    await expect(sut.execute(input)).rejects.toThrow(ItemNotFoundError);
  });

  test('Deve lançar erro ao tentar coletar item já coletado', async () => {
    const input: CollectItemInput = {
      userId: existingUser.getId(),
      itemId: availableItem.getId(),
      userLatitude: availableItem.getLatitude(),
      userLongitude: availableItem.getLongitude(),
    };

    // Primeira coleta
    await sut.execute(input);

    // Segunda tentativa de coleta
    await expect(sut.execute(input)).rejects.toThrow('Item already collected');
  });

  test('Múltiplos usuários não podem coletar o mesmo item', async () => {
    const anotherUser = await userRepository.create(
      User.create({
        name: 'Jane Doe',
        email: 'janedoe@gmail.com',
        password: 'password123',
      }),
    );

    // Primeiro usuário coleta
    await sut.execute({
      userId: existingUser.getId(),
      itemId: availableItem.getId(),
      userLatitude: availableItem.getLatitude(),
      userLongitude: availableItem.getLongitude(),
    });

    // Segundo usuário tenta coletar
    await expect(
      sut.execute({
        userId: anotherUser.getId(),
        itemId: availableItem.getId(),
        userLatitude: availableItem.getLatitude(),
        userLongitude: availableItem.getLongitude(),
      }),
    ).rejects.toThrow('Item already collected');
  });
});
