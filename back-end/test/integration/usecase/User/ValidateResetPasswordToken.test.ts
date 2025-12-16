import { UnauthorizedError } from '@/application/error/UnauthorizedError';
import { UserNotFoundError } from '@/application/error/UserNotFoundError';
import {
  ValidateResetPasswordToken,
  ValidateResetPasswordTokenInput,
} from '@/application/usecase/User/ValidateResetPasswordToken';
import { User } from '@/domain/entity/User';
import { UserRepository } from '@/domain/repository/UserRepository';
import { InMemoryUserRepository } from '@/infra/repository/InMemory/InMemoryUserRepository';

let sut: ValidateResetPasswordToken;
let userRepository: UserRepository;
let existingUser: User;
const validToken = '1234';

beforeEach(async () => {
  userRepository = new InMemoryUserRepository();
  sut = new ValidateResetPasswordToken(userRepository);

  existingUser = await userRepository.create(
    User.create({
      name: 'John Doe',
      email: 'johndoe@gmail.com',
      password: 'password123',
    }),
  );

  existingUser.setResetPasswordToken(validToken);
  await userRepository.update(existingUser);
});

describe('ValidateResetPasswordToken', () => {
  test('Deve validar token correto', async () => {
    const input: ValidateResetPasswordTokenInput = {
      email: existingUser.getEmail(),
      token: validToken,
    };

    const output = await sut.execute(input);

    expect(output.valid).toBe(true);
  });

  test('Deve lançar erro com token inválido', async () => {
    const input: ValidateResetPasswordTokenInput = {
      email: existingUser.getEmail(),
      token: 'wrong-token',
    };

    await expect(sut.execute(input)).rejects.toThrow(UnauthorizedError);
  });

  test('Deve lançar erro com email inexistente', async () => {
    const input: ValidateResetPasswordTokenInput = {
      email: 'nonexistent@gmail.com',
      token: validToken,
    };

    await expect(sut.execute(input)).rejects.toThrow(UserNotFoundError);
  });

  test('Deve lançar erro quando usuário não tem token', async () => {
    existingUser.setResetPasswordToken(undefined);
    await userRepository.update(existingUser);

    const input: ValidateResetPasswordTokenInput = {
      email: existingUser.getEmail(),
      token: validToken,
    };

    await expect(sut.execute(input)).rejects.toThrow(UnauthorizedError);
  });
});
