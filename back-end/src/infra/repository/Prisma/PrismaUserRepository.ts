import { User } from '@/domain/entity/User';
import { UserRepository } from '@/domain/repository/UserRepository';
import { Transaction } from '@/domain/repository/TransactionManager';
import { PrismaUserMapper } from './Mappers/PrismaUserMapper';
import { PrismaClient } from '@prisma/client';

export class PrismaUserRepository implements UserRepository {
  private readonly prisma: PrismaClient;

  constructor(prisma: PrismaClient) {
    this.prisma = prisma;
  }

  async create(user: User, tx?: Transaction): Promise<User> {
    const client = (tx as PrismaClient) || this.prisma;
    const createdUser = await client.user.create({
      data: PrismaUserMapper.toPrisma(user),
      include: { collectedItems: true },
    });
    return PrismaUserMapper.toDomain(createdUser);
  }

  async update(user: User, tx?: Transaction): Promise<User> {
    const client = (tx as PrismaClient) || this.prisma;
    const updatedUser = await client.user.update({
      where: { id: user.getId() },
      data: PrismaUserMapper.toPrisma(user),
      include: { collectedItems: true },
    });
    return PrismaUserMapper.toDomain(updatedUser);
  }

  async delete(user: User, tx?: Transaction): Promise<User> {
    const client = (tx as PrismaClient) || this.prisma;
    const deletedUser = await client.user.delete({
      where: { id: user.getId() },
      include: { collectedItems: true },
    });
    return PrismaUserMapper.toDomain(deletedUser);
  }

  async findById(id: string, tx?: Transaction): Promise<User | undefined> {
    const client = (tx as PrismaClient) || this.prisma;
    const userPrisma = await client.user.findUnique({
      where: { id },
      include: { collectedItems: true },
    });
    return userPrisma ? PrismaUserMapper.toDomain(userPrisma) : undefined;
  }

  async findByEmail(
    email: string,
    tx?: PrismaClient,
  ): Promise<User | undefined> {
    const client = tx || this.prisma;
    const userPrisma = await client.user.findUnique({
      where: { email },
      include: { collectedItems: true },
    });
    return userPrisma ? PrismaUserMapper.toDomain(userPrisma) : undefined;
  }

  async findAll(): Promise<User[]> {
    const usersPrisma = await this.prisma.user.findMany({
      include: { collectedItems: true },
    });
    return usersPrisma.map(PrismaUserMapper.toDomain);
  }
}
