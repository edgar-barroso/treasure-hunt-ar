import { UserNotFoundError } from "@/application/error/UserNotFoundError";
import { GetUser } from "@/application/usecase/User/GetUser";
import { User } from "@/domain/entity/User";
import { UserRepository } from "@/domain/repository/UserRepository";
import { ItemRepository } from "@/domain/repository/ItemRepository";
import { InMemoryUserRepository } from "@/infra/repository/InMemory/InMemoryUserRepository";
import { InMemoryItemRepository } from "@/infra/repository/InMemory/InMemoryItemRepository";

let sut: GetUser;
let user: User;
let userRepository: UserRepository;
let itemRepository: ItemRepository;

beforeEach(async () => {
  userRepository = new InMemoryUserRepository();
  itemRepository = new InMemoryItemRepository();
  sut = new GetUser(userRepository, itemRepository);
  user = User.create({
    email: "johndoeexist@gmail.com",
    name: "john doe",
    password: "johndoe1234",
  });
  await userRepository.create(user);
});

describe("GetUser", () => {
  test("Deve ser possivel receber um usuário", async () => {
    const input = {
      id: user.getId(),
    };
    const output = await sut.execute(input);
    expect(output).toMatchObject({
      email: "johndoeexist@gmail.com",
      name: "john doe",
    });
  });

  test("Deve deve levantar um erro ao tentar receber um usuário que não existe", async () => {
    const input = {
      id: "notexistsid",
    };
    expect(async () => await sut.execute(input)).rejects.toThrow(
      UserNotFoundError
    );
  });
});
