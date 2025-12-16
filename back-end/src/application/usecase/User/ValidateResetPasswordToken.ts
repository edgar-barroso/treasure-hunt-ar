import { UserRepository } from '@/domain/repository/UserRepository';
import { UserNotFoundError } from '../../error/UserNotFoundError';
import { UnauthorizedError } from '@/application/error/UnauthorizedError';

export interface ValidateResetPasswordTokenInput {
  email: string;
  token: string;
}

export interface ValidateResetPasswordTokenOutput {
  valid: boolean;
}

export class ValidateResetPasswordToken {
  constructor(private readonly userRepository: UserRepository) {}

  async execute({
    email,
    token,
  }: ValidateResetPasswordTokenInput): Promise<ValidateResetPasswordTokenOutput> {
    const user = await this.userRepository.findByEmail(email);
    if (!user) throw new UserNotFoundError();
    
    const isValid = user.getResetPasswordToken() === token;
    
    if (!isValid) {
      throw new UnauthorizedError('Invalid reset password token');
    }

    return { valid: true };
  }
}
