import { Item } from '../entity/Item';
import { Transaction } from './TransactionManager';

export interface ItemRepository {
  create(item: Item, tx?: Transaction): Promise<Item>;
  findById(id: string, tx?: Transaction): Promise<Item | undefined>;
  update(item: Item, tx?: Transaction): Promise<Item>;
  delete(item: Item, tx?: Transaction): Promise<Item>;
  findAll(): Promise<Item[]>;
}
