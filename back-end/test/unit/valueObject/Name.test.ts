import { ValidationError } from "@/domain/error/ValidationError";
import { Name } from "@/domain/valueObject/Name";

describe("Name", () => {
  test("deve criar uma instância válida de Name", () => {
    const name = new Name("John Doe");
    expect(name.getValue()).toBe("John Doe");
  });

  test("deve lançar um erro ao criar uma instância com menos de 6 caracteres", () => {
    expect(() => new Name("John")).toThrow(
      new ValidationError("Name"),
    );
  });

  test("deve aceitar nome com exatamente 6 caracteres", () => {
    const name = new Name("JohnDo");
    expect(name.getValue()).toBe("JohnDo");
  });

  test("deve aceitar nome longo", () => {
    const longName = "John Michael Christopher Anderson";
    const name = new Name(longName);
    expect(name.getValue()).toBe(longName);
  });
});
