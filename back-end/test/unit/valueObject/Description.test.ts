import { ValidationError } from "@/domain/error/ValidationError";
import { Description } from "@/domain/valueObject/Description";

describe("Description", () => {
  test("deve criar uma instância válida de Description", () => {
    const description = new Description("Esta é uma descrição válida");
    expect(description.getValue()).toBe("Esta é uma descrição válida");
  });

  test("deve lançar um erro ao criar uma instância com menos de 6 caracteres", () => {
    expect(() => new Description("curta")).toThrow(
      new ValidationError("Description"),
    );
  });

  test("deve aceitar descrição com exatamente 6 caracteres", () => {
    const description = new Description("123456");
    expect(description.getValue()).toBe("123456");
  });

  test("deve aceitar descrição longa", () => {
    const longDescription = "Esta é uma descrição muito longa para testar o limite máximo de caracteres permitidos no campo de descrição";
    const description = new Description(longDescription);
    expect(description.getValue()).toBe(longDescription);
  });
});
