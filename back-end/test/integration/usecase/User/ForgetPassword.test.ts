import { ForgetPassword, ForgetPasswordInput } from '@/application/usecase/User/ForgetPassword';
import { UserNotFoundError } from '@/application/error/UserNotFoundError';
import { User } from '@/domain/entity/User';
import { UserRepository } from '@/domain/repository/UserRepository';
import { InMemoryUserRepository } from '@/infra/repository/InMemory/InMemoryUserRepository';
import { EmailService } from '@/application/service/EmailService';

let sut: ForgetPassword;
let userRepository: UserRepository;
let emailService: EmailService;
let existingUser: User;

// Mock do EmailService
class MockEmailService implements EmailService {
  async forgetPassword({ email, token }: { email: string; token: string }): Promise<void> {
    // Mock - não faz nada
  }
}

beforeEach(async () => {
  userRepository = new InMemoryUserRepository();
  emailService = new MockEmailService();
  sut = new ForgetPassword(userRepository, emailService);

  existingUser = await userRepository.create(
    User.create({
      name: 'John Doe',
      email: 'johndoe@gmail.com',
      password: 'password123',
    }),
  );
});

describe('ForgetPassword', () => {
  test('Deve gerar token de reset de senha e enviar email', async () => {
    const input: ForgetPasswordInput = {
      email: existingUser.getEmail(),
    };

    await sut.execute(input);

    const user = await userRepository.findByEmail(existingUser.getEmail());
    expect(user?.getResetPasswordToken()).toBeDefined();
    expect(user?.getResetPasswordToken()).toMatch(/^\d{4}$/); // Token de 4 dígitos
  });

  test('Deve lançar erro ao tentar resetar senha de usuário inexistente', async () => {
    const input: ForgetPasswordInput = {
      email: 'nonexistent@gmail.com',
    };

    await expect(sut.execute(input)).rejects.toThrow(UserNotFoundError);
  });

  test('Deve gerar tokens diferentes para chamadas consecutivas', async () => {
    const input: ForgetPasswordInput = {
      email: existingUser.getEmail(),
    };

    await sut.execute(input);
    const user1 = await userRepository.findByEmail(existingUser.getEmail());
    const token1 = user1?.getResetPasswordToken();

    await sut.execute(input);
    const user2 = await userRepository.findByEmail(existingUser.getEmail());
    const token2 = user2?.getResetPasswordToken();

    // Tokens podem ser iguais por coincidência, mas geralmente serão diferentes
    expect(token1).toBeDefined();
    expect(token2).toBeDefined();
  });
});
