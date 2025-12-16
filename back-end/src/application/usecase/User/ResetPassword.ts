import { UserRepository } from '@/domain/repository/UserRepository';
import { UserNotFoundError } from '../../error/UserNotFoundError';
import { UnauthorizedError } from '@/application/error/UnauthorizedError';

export interface ResetPasswordInput {
  email: string;
  token: string;
  newPassword: string;
}

export class ResetPassword {
  constructor(
    private readonly userRepository: UserRepository,
  ) {}

  async execute({ email, token, newPassword }: ResetPasswordInput): Promise<void> {
    const user = await this.userRepository.findByEmail(email);
    if (!user) throw new UserNotFoundError();
    if (user.getResetPasswordToken() !== token) {
      throw new UnauthorizedError('Invalid reset password token');
    }
    user.setPassword(newPassword);
    user.setResetPasswordToken(undefined);
    await this.userRepository.update(user);
  }
}
