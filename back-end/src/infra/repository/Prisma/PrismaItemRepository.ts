import { Item } from '@/domain/entity/Item';
import { ItemRepository } from '@/domain/repository/ItemRepository';
import { Transaction } from '@/domain/repository/TransactionManager';
import { PrismaClient, Prisma } from '@prisma/client';
import { PrismaItemMapper } from './Mappers/PrismaItemMapper';

export class PrismaItemRepository implements ItemRepository {
  private readonly item: PrismaClient['item'];
  private readonly prisma: PrismaClient;

  constructor(prisma: PrismaClient) {
    this.prisma = prisma;
    this.item = prisma.item;
  }

  async create(item: Item, tx?: Transaction): Promise<Item> {
    const client = (tx as PrismaClient) || this.prisma;
    const data = PrismaItemMapper.toPrisma(item);
    const longitude = item.getLongitude();
    const latitude = item.getLatitude();

    const createdItem = await client.$queryRaw<any[]>`
      INSERT INTO "Item" (id, name, description, point, "createdAt", "updatedAt", "collectedAt", "collectedById")
      VALUES (
        ${data.id},
        ${data.name},
        ${data.description},
        ST_SetSRID(ST_MakePoint(${longitude}, ${latitude}), 4326)::geography,
        ${data.createdAt},
        ${data.updatedAt},
        ${data.collectedAt},
        ${data.collectedById}
      )
      RETURNING id, name, description, ST_AsGeoJSON(point)::text as point, "createdAt", "updatedAt", "collectedAt", "collectedById"
    `;

    return PrismaItemMapper.toDomain(createdItem[0]);
  }

  async findById(id: string, tx?: Transaction): Promise<Item | undefined> {
    const client = (tx as PrismaClient) || this.prisma;
    const items = await client.$queryRaw<any[]>`
      SELECT id, name, description, ST_AsGeoJSON(point)::text as point, "createdAt", "updatedAt", "collectedAt", "collectedById"
      FROM "Item"
      WHERE id = ${id}
    `;

    return items.length > 0 ? PrismaItemMapper.toDomain(items[0]) : undefined;
  }

  async update(item: Item, tx?: Transaction): Promise<Item> {
    const client = (tx as PrismaClient) || this.prisma;
    const data = PrismaItemMapper.toPrisma(item);
    const longitude = item.getLongitude();
    const latitude = item.getLatitude();

    const updatedItems = await client.$queryRaw<any[]>`
      UPDATE "Item"
      SET 
        name = ${data.name},
        description = ${data.description},
        point = ST_SetSRID(ST_MakePoint(${longitude}, ${latitude}), 4326)::geography,
        "updatedAt" = ${data.updatedAt},
        "collectedAt" = ${data.collectedAt},
        "collectedById" = ${data.collectedById}
      WHERE id = ${item.getId()}
      RETURNING id, name, description, ST_AsGeoJSON(point)::text as point, "createdAt", "updatedAt", "collectedAt", "collectedById"
    `;

    return PrismaItemMapper.toDomain(updatedItems[0]);
  }

  async delete(item: Item, tx?: Transaction): Promise<Item> {
    const client = (tx as PrismaClient) || this.prisma;
    const deletedItems = await client.$queryRaw<any[]>`
      DELETE FROM "Item"
      WHERE id = ${item.getId()}
      RETURNING id, name, description, ST_AsGeoJSON(point)::text as point, "createdAt", "updatedAt", "collectedAt", "collectedById"
    `;

    return PrismaItemMapper.toDomain(deletedItems[0]);
  }

  async findAll(): Promise<Item[]> {
    const items = await this.prisma.$queryRaw<any[]>`
      SELECT id, name, description, ST_AsGeoJSON(point)::text as point, "createdAt", "updatedAt", "collectedAt", "collectedById"
      FROM "Item"
    `;

    return items.map(PrismaItemMapper.toDomain);
  }
}
