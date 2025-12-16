import {
  TransactionManager,
  Transaction,
} from '@/domain/repository/TransactionManager';

/**
 * Implementação em memória do TransactionManager para testes
 * Simula transações mas não fornece rollback real
 */
export class InMemoryTransactionManager implements TransactionManager {
  private static instance: InMemoryTransactionManager;

  static getInstance() {
    if (!InMemoryTransactionManager.instance) {
      InMemoryTransactionManager.instance = new InMemoryTransactionManager();
    }
    return InMemoryTransactionManager.instance;
  }

  async runInTransaction<T>(
    callback: (transaction: Transaction) => Promise<T>,
  ): Promise<T> {
    // Para testes em memória, simplesmente executamos o callback
    // sem transação real (pois não há banco de dados)
    return await callback(null);
  }
}
