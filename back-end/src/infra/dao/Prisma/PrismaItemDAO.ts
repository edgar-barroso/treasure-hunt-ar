import { ItemDAO } from '@/application/dao/ItemDAO';
import { PrismaClient, Prisma } from '@prisma/client';
import { Injectable } from '@nestjs/common';

@Injectable()
export class PrismaItemDAO implements ItemDAO {
  private readonly prisma: PrismaClient;

  constructor(prisma: PrismaClient) {
    this.prisma = prisma;
  }

  async findByCoordinate(
    latitude: number,
    longitude: number,
    radiusInMeters: number,
  ): Promise<
    {
      id: string;
      name: string;
      description: string;
      latitude: number;
      longitude: number;
    }[]
  > {
    // Usar PostGIS ST_DWithin para busca otimizada com índice GIST
    // ST_DWithin retorna verdadeiro se a distância entre dois pontos é menor ou igual ao raio
    // ST_Y extrai latitude, ST_X extrai longitude do ponto geográfico
    // Filtrar apenas itens não coletados (collectedById IS NULL)
    const items = await this.prisma.$queryRaw<
      {
        id: string;
        name: string;
        description: string;
        latitude: number;
        longitude: number;
      }[]
    >`
      SELECT 
        id, 
        name, 
        description,
        ST_Y(point::geometry) as latitude,
        ST_X(point::geometry) as longitude
      FROM "Item"
      WHERE ST_DWithin(
        point,
        ST_SetSRID(ST_MakePoint(${longitude}, ${latitude}), 4326)::geography,
        ${radiusInMeters}
      )
      AND "collectedById" IS NULL
    `;

    return items;
  }

  async findAll(
    page: number,
    pageLength: number,
  ): Promise<
    {
      id: string;
      name: string;
      description: string;
      latitude: number;
      longitude: number;
    }[]
  > {
    const offset = (page - 1) * pageLength;

    const items = await this.prisma.$queryRaw<
      {
        id: string;
        name: string;
        description: string;
        latitude: number;
        longitude: number;
      }[]
    >`
      SELECT 
        id, 
        name, 
        description,
        ST_Y(point::geometry) as latitude,
        ST_X(point::geometry) as longitude
      FROM "Item"
      ORDER BY "createdAt" DESC
      LIMIT ${pageLength}
      OFFSET ${offset}
    `;

    return items;
  }

  async countAll(): Promise<number> {
    const result = await this.prisma.$queryRaw<[{ count: bigint }]>`
      SELECT COUNT(*) as count FROM "Item"
    `;
    const count = Number(result[0].count);
    return count;
  }
}
