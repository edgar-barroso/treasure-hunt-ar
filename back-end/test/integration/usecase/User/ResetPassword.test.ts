import { ResetPassword, ResetPasswordInput } from '@/application/usecase/User/ResetPassword';
import { UserNotFoundError } from '@/application/error/UserNotFoundError';
import { UnauthorizedError } from '@/application/error/UnauthorizedError';
import { User } from '@/domain/entity/User';
import { UserRepository } from '@/domain/repository/UserRepository';
import { InMemoryUserRepository } from '@/infra/repository/InMemory/InMemoryUserRepository';

let sut: ResetPassword;
let userRepository: UserRepository;
let existingUser: User;
const validToken = '1234';

beforeEach(async () => {
  userRepository = new InMemoryUserRepository();
  sut = new ResetPassword(userRepository);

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

describe('ResetPassword', () => {
  test('Deve resetar a senha com token válido', async () => {
    const newPassword = 'newpassword123';
    const input: ResetPasswordInput = {
      email: existingUser.getEmail(),
      token: validToken,
      newPassword,
    };

    await sut.execute(input);

    const user = await userRepository.findByEmail(existingUser.getEmail());
    expect(user?.getPassword().matches(newPassword)).toBe(true);
    expect(user?.getResetPasswordToken()).toBeUndefined();
  });

  test('Deve lançar erro com token inválido', async () => {
    const input: ResetPasswordInput = {
      email: existingUser.getEmail(),
      token: 'wrong-token',
      newPassword: 'newpassword123',
    };

    await expect(sut.execute(input)).rejects.toThrow(UnauthorizedError);
  });

  test('Deve lançar erro com usuário inexistente', async () => {
    const input: ResetPasswordInput = {
      email: 'nonexistent@gmail.com',
      token: validToken,
      newPassword: 'newpassword123',
    };

    await expect(sut.execute(input)).rejects.toThrow(UserNotFoundError);
  });

  test('Deve remover o token após reset bem-sucedido', async () => {
    const input: ResetPasswordInput = {
      email: existingUser.getEmail(),
      token: validToken,
      newPassword: 'newpassword123',
    };

    await sut.execute(input);

    const user = await userRepository.findByEmail(existingUser.getEmail());
    expect(user?.getResetPasswordToken()).toBeUndefined();
  });

  test('Não deve resetar senha se token não foi definido', async () => {
    existingUser.setResetPasswordToken(undefined);
    await userRepository.update(existingUser);

    const input: ResetPasswordInput = {
      email: existingUser.getEmail(),
      token: validToken,
      newPassword: 'newpassword123',
    };

    await expect(sut.execute(input)).rejects.toThrow(UnauthorizedError);
  });
});
