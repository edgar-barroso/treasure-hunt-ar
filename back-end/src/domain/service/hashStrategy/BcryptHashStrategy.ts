import * as bcrypt from 'bcrypt';
import { HashStrategy } from './HashStrategy';
export class BcryptHashStrategy implements HashStrategy {
  private readonly saltRounds: number;

  constructor(saltRounds: number = 10) {
    this.saltRounds = saltRounds;
  }

  hash(plainTextPassword: string): string {
    return bcrypt.hashSync(plainTextPassword, this.saltRounds);
  }

  verify(plainTextPassword: string, hashedValue: string): boolean {
    return bcrypt.compareSync(plainTextPassword, hashedValue);
  }
}
