import { ItemNotFoundError } from '@/application/error/ItemNotFoundError';
import {
  DeleteItem,
  DeleteItemInput,
} from '@/application/usecase/Item/DeleteItem';
import { Item } from '@/domain/entity/Item';
import { ItemRepository } from '@/domain/repository/ItemRepository';
import { InMemoryItemRepository } from '@/infra/repository/InMemory/InMemoryItemRepository';

let sut: DeleteItem;
let itemRepository: ItemRepository;
let existingItem: Item;

beforeEach(async () => {
  itemRepository = new InMemoryItemRepository();
  sut = new DeleteItem(itemRepository);
  existingItem = await itemRepository.create(
    Item.create({
      name: 'Armadura Velha',
      description: 'Uma armadura desgastada pelo tempo',
      latitude: -23.5505,
      longitude: -46.6333,
    }),
  );
});

describe('DeleteItem', () => {
  test('Deve ser possível deletar um item', async () => {
    const input: DeleteItemInput = {
      id: existingItem.getId(),
    };
    const output = await sut.execute(input);
    expect(output).toMatchObject({
      id: existingItem.getId(),
      name: existingItem.getName(),
      description: existingItem.getDescription(),
    });
    const deletedItem = await itemRepository.findById(existingItem.getId());
    expect(deletedItem).toBeUndefined();
  });

  test('Deve lançar erro ao deletar item inexistente', async () => {
    const input: DeleteItemInput = {
      id: 'non-existent-id',
    };
    await expect(sut.execute(input)).rejects.toThrow(ItemNotFoundError);
  });
});
