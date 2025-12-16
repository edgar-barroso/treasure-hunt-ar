import { User } from "@/domain/entity/User";
import { ValidationError } from "@/domain/error/ValidationError";
import { dummyUserProps } from "../../utils";

describe("User", () => {
  test("Deve ser possivel criar um usuário", () => {
    const userProps = dummyUserProps();
    const user = User.create(userProps);
    expect(user.getName()).toBe(user.getName());
    expect(user.getEmail()).toBe(user.getEmail());
    const isMatch = user.getPassword().matches(userProps.password);
    expect(isMatch).toBeTruthy();
  });

  test("Deve falhar ao validar email do usuário", () => {
    const userProps = dummyUserProps({email:"invalid_email"});
    expect(() => User.create(userProps)).toThrow(
      ValidationError,
    );
  });

  test("Deve falhar ao validar senha do usuário", () => {
    const userProps = dummyUserProps({password: "131-d2=1s"});
    expect(() => User.create(userProps)).toThrow(
      ValidationError,
    );
  });

  test("Deve criar usuário com inventário vazio", () => {
    const userProps = dummyUserProps();
    const user = User.create(userProps);
    expect(user.getInventory()).toEqual([]);
    expect(user.getInventoryCount()).toBe(0);
  });

  test("Deve adicionar item ao inventário", () => {
    const user = User.create(dummyUserProps());
    const itemId = "item-id-123";

    user.addItemToInventory(itemId);

    expect(user.getInventoryCount()).toBe(1);
    expect(user.hasItemInInventory(itemId)).toBe(true);
  });

  test("Não deve adicionar item duplicado ao inventário", () => {
    const user = User.create(dummyUserProps());
    const itemId = "item-id-123";

    user.addItemToInventory(itemId);
    user.addItemToInventory(itemId);

    expect(user.getInventoryCount()).toBe(1);
  });

  test("Deve remover item do inventário", () => {
    const user = User.create(dummyUserProps());
    const itemId = "item-id-456";

    user.addItemToInventory(itemId);
    expect(user.getInventoryCount()).toBe(1);

    user.removeItemFromInventory(itemId);
    expect(user.getInventoryCount()).toBe(0);
    expect(user.hasItemInInventory(itemId)).toBe(false);
  });

  test("Deve verificar se item existe no inventário", () => {
    const user = User.create(dummyUserProps());
    const itemId = "item-id-789";

    expect(user.hasItemInInventory(itemId)).toBe(false);
    
    user.addItemToInventory(itemId);
    expect(user.hasItemInInventory(itemId)).toBe(true);
  });

  test("Deve limpar todo o inventário", () => {
    const user = User.create(dummyUserProps());
    const itemId1 = "item-1";
    const itemId2 = "item-2";

    user.addItemToInventory(itemId1);
    user.addItemToInventory(itemId2);
    expect(user.getInventoryCount()).toBe(2);

    user.clearInventory();
    expect(user.getInventoryCount()).toBe(0);
    expect(user.getInventory()).toEqual([]);
  });

  test("Deve criar usuário com inventário inicial", () => {
    const itemIds = ["item-inicial-1", "item-inicial-2"];
    const user = User.create({
      ...dummyUserProps(),
      inventory: itemIds,
    });

    expect(user.getInventoryCount()).toBe(2);
    expect(user.hasItemInInventory(itemIds[0])).toBe(true);
    expect(user.hasItemInInventory(itemIds[1])).toBe(true);
  });

  test("Deve retornar cópia do inventário, não a referência", () => {
    const user = User.create(dummyUserProps());
    const itemId = "item-test";
    
    user.addItemToInventory(itemId);
    const inventory = user.getInventory();
    
    // Modificar a cópia não deve afetar o inventário original
    inventory.push("fake-item-id");
    
    expect(user.getInventoryCount()).toBe(1);
  });

  test("Deve definir e obter token de reset de senha", () => {
    const user = User.create(dummyUserProps());
    const token = "1234";

    expect(user.getResetPasswordToken()).toBeUndefined();

    user.setResetPasswordToken(token);
    expect(user.getResetPasswordToken()).toBe(token);
  });

  test("Deve remover token de reset de senha", () => {
    const user = User.create(dummyUserProps());
    const token = "1234";

    user.setResetPasswordToken(token);
    expect(user.getResetPasswordToken()).toBe(token);

    user.setResetPasswordToken(undefined);
    expect(user.getResetPasswordToken()).toBeUndefined();
  });

  test("Deve criar usuário com token de reset de senha", () => {
    const token = "1234";
    const user = User.create({
      ...dummyUserProps(),
      resetPasswordToken: token,
    });

    expect(user.getResetPasswordToken()).toBe(token);
  });
});
