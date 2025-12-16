import { CreateItem, CreateItemInput } from '@/application/usecase/Item/CreateItem';
import { Item } from '@/domain/entity/Item';
import { ItemRepository } from '@/domain/repository/ItemRepository';
import { InMemoryItemRepository } from '@/infra/repository/InMemory/InMemoryItemRepository';

let sut: CreateItem;
let itemRepository: ItemRepository;

beforeEach(async () => {
  itemRepository = new InMemoryItemRepository();
  sut = new CreateItem(itemRepository);
});

describe('CreateItem', () => {
  test('Deve ser possível criar um item', async () => {
    const input: CreateItemInput = {
      name: 'Espada Lendária',
      description: 'Uma espada poderosa encontrada na dungeon',
      latitude: -23.5505,
      longitude: -46.6333,
    };
    const output = await sut.execute(input);
    expect(output).toMatchObject({ 
      name: input.name, 
      description: input.description,
      latitude: input.latitude,
      longitude: input.longitude,
    });
    expect(output.id).toBeDefined();
    const item = await itemRepository.findById(output.id);
    expect(item).toBeDefined();
  });
});
