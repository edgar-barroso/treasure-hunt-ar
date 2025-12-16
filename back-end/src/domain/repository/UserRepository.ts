import { User } from '../entity/User';
import { Transaction } from './TransactionManager';

export interface UserRepository {
  update(user: User, tx?: Transaction): Promise<User>;
  delete(user: User, tx?: Transaction): Promise<User>;
  create(user: User, tx?: Transaction): Promise<User>;
  findById(id: string, tx?: Transaction): Promise<User | undefined>;
  findByEmail(email: string, tx?: Transaction): Promise<User | undefined>;
}
