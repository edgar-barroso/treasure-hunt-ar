import {
  TransactionManager,
  Transaction,
} from '@/domain/repository/TransactionManager';
import { PrismaClient } from '@prisma/client';
import { Injectable } from '@nestjs/common';

/**
 * Implementação concreta do TransactionManager usando Prisma
 * Infraestrutura: responsável pela comunicação com o banco de dados
 */
@Injectable()
export class PrismaTransactionManager implements TransactionManager {
  constructor(private readonly prisma: PrismaClient) {}

  /**
   * Executa operações dentro de uma transação do Prisma
   * Utiliza Interactive Transactions do Prisma
   *
   * @see https://www.prisma.io/docs/concepts/components/prisma-client/transactions#interactive-transactions
   */
  async runInTransaction<T>(
    callback: (transaction: Transaction) => Promise<T>,
  ): Promise<T> {
    return await this.prisma.$transaction(
      async (tx) => {
        return await callback(tx as PrismaClient);
      },
      {
        maxWait: 5000, // Tempo máximo de espera para adquirir a transação: 5s
        timeout: 10000, // Timeout da transação: 10s
        isolationLevel: 'ReadCommitted', // Nível de isolamento padrão
      },
    );
  }
}
