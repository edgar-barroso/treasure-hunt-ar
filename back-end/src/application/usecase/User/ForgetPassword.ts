import { UserRepository } from '@/domain/repository/UserRepository';
import { UserNotFoundError } from '../../error/UserNotFoundError';
import { EmailService } from '@/application/service/EmailService';
import { randomInt } from 'crypto';

export interface ForgetPasswordInput {
  email: string;
}

export class ForgetPassword {
  constructor(
    private readonly userRepository: UserRepository,
    private readonly emailService: EmailService,
  ) {}

  async execute({ email }: ForgetPasswordInput): Promise<void> {
    const user = await this.userRepository.findByEmail(email);
    if (!user) throw new UserNotFoundError();
    const token = randomInt(1000, 9999).toString();
    user.setResetPasswordToken(token);
    await this.emailService.forgetPassword({ email, token });
    await this.userRepository.update(user);
  }
}
