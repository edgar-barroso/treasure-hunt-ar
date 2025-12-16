/**
 * Tipo genérico para transação de banco de dados
 * Abstração que não depende de tecnologia específica (Clean Architecture)
 */
export type Transaction = any;

/**
 * Interface para gerenciamento de transações no banco de dados
 * Seguindo DDD: abstração no domínio, implementação na infraestrutura
 */
export interface TransactionManager {
  /**
   * Executa múltiplas operações dentro de uma transação atômica
   * Se qualquer operação falhar, todas são revertidas (rollback)
   *
   * @param callback Função que contém as operações a serem executadas
   * @returns Promise com o resultado da transação
   * @throws Error se alguma operação dentro da transação falhar
   *
   * @example
   * await transactionManager.runInTransaction(async (tx) => {
   *   await userRepository.create(userData, tx);
   *   await itemRepository.create(itemData, tx);
   * });
   */
  runInTransaction<T>(
    callback: (transaction: Transaction) => Promise<T>,
  ): Promise<T>;
}
