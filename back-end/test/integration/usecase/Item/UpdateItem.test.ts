import { ItemNotFoundError } from '@/application/error/ItemNotFoundError';
import {
  UpdateItem,
  UpdateItemInput,
} from '@/application/usecase/Item/UpdateItem';
import { Item } from '@/domain/entity/Item';
import { ItemRepository } from '@/domain/repository/ItemRepository';
import { InMemoryItemRepository } from '@/infra/repository/InMemory/InMemoryItemRepository';

let sut: UpdateItem;
let itemRepository: ItemRepository;
let existingItem: Item;

beforeEach(async () => {
  itemRepository = new InMemoryItemRepository();
  sut = new UpdateItem(itemRepository);
  existingItem = await itemRepository.create(
    Item.create({
      name: 'Escudo de Ferro',
      description: 'Um escudo resistente',
      latitude: -23.5505,
      longitude: -46.6333,
    }),
  );
});

describe('UpdateItem', () => {
  test('Deve ser possível atualizar o nome de um item', async () => {
    const input: UpdateItemInput = {
      id: existingItem.getId(),
      name: 'Escudo de Aço',
    };
    const output = await sut.execute(input);
    expect(output.name).toBe('Escudo de Aço');
    expect(output.description).toBe(existingItem.getDescription());
  });

  test('Deve ser possível atualizar a descrição de um item', async () => {
    const input: UpdateItemInput = {
      id: existingItem.getId(),
      description: 'Um escudo muito resistente e durável',
    };
    const output = await sut.execute(input);
    expect(output.description).toBe('Um escudo muito resistente e durável');
    expect(output.name).toBe(existingItem.getName());
  });

  test('Deve ser possível atualizar nome e descrição juntos', async () => {
    const input: UpdateItemInput = {
      id: existingItem.getId(),
      name: 'Escudo Lendário',
      description: 'Forjado pelos deuses antigos',
    };
    const output = await sut.execute(input);
    expect(output.name).toBe('Escudo Lendário');
    expect(output.description).toBe('Forjado pelos deuses antigos');
  });

  test('Deve lançar erro ao atualizar item inexistente', async () => {
    const input: UpdateItemInput = {
      id: 'non-existent-id',
      name: 'Novo Nome',
    };
    await expect(sut.execute(input)).rejects.toThrow(ItemNotFoundError);
  });
});
