import { Item } from '@/domain/entity/Item';
import { ItemRepository } from '@/domain/repository/ItemRepository';

export class InMemoryItemRepository implements ItemRepository {
  private items: Item[] = [];

  async create(item: Item): Promise<Item> {
    this.items.push(item);
    return item;
  }

  async findById(id: string): Promise<Item | undefined> {
    return this.items.find((item) => item.getId() === id);
  }

  async update(item: Item): Promise<Item> {
    const index = this.items.findIndex((i) => i.getId() === item.getId());
    if (index !== -1) {
      this.items[index] = item;
    }
    return item;
  }

  async delete(item: Item): Promise<Item> {
    this.items = this.items.filter((i) => i.getId() !== item.getId());
    return item;
  }

  async findAll(): Promise<Item[]> {
    return [...this.items];
  }
}
