import { env } from '@/env';
import type { ItemDAO } from '@/application/dao/ItemDAO';

export interface FetchItemsInput {
  page: number;
  pageLength?: number;
}

export interface FetchItemsOutput {
  items: { id: string; name: string; description: string; latitude: number; longitude: number }[];
  total: number;
}

export class FetchItems {
  constructor(private readonly itemDAO: ItemDAO) {}

  async execute({
    page,
    pageLength,
  }: FetchItemsInput): Promise<FetchItemsOutput> {
    const [items, total] = await Promise.all([
      this.itemDAO.findAll(page, pageLength || env.MAX_PAGE_LENGTH),
      this.itemDAO.countAll(),
    ]);
    return { items, total };
  }
}
