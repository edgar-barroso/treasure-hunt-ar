import { ItemNotFoundError } from '@/application/error/ItemNotFoundError';
import { GetItem, GetItemInput } from '@/application/usecase/Item/GetItem';
import { Item } from '@/domain/entity/Item';
import { ItemRepository } from '@/domain/repository/ItemRepository';
import { InMemoryItemRepository } from '@/infra/repository/InMemory/InMemoryItemRepository';

let sut: GetItem;
let itemRepository: ItemRepository;
let existingItem: Item;

beforeEach(async () => {
  itemRepository = new InMemoryItemRepository();
  sut = new GetItem(itemRepository);
  existingItem = await itemRepository.create(
    Item.create({
      name: 'Poção de Vida',
      description: 'Restaura 50 pontos de vida',
      latitude: -23.5505,
      longitude: -46.6333,
    }),
  );
});

describe('GetItem', () => {
  test('Deve ser possível buscar um item por id', async () => {
    const input: GetItemInput = {
      id: existingItem.getId(),
    };
    const output = await sut.execute(input);
    expect(output).toMatchObject({
      id: existingItem.getId(),
      name: existingItem.getName(),
      description: existingItem.getDescription(),
    });
  });

  test('Deve lançar erro ao buscar item inexistente', async () => {
    const input: GetItemInput = {
      id: 'non-existent-id',
    };
    await expect(sut.execute(input)).rejects.toThrow(ItemNotFoundError);
  });
});
