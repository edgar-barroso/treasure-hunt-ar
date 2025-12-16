import { ItemDAO } from '../ItemDAO';
import { UserDAO } from '../UserDAO';

export interface DAOFactory {
  createUserDAO(): UserDAO;
  createItemDAO(): ItemDAO;
}
