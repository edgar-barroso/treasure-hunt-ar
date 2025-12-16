import { dummyItemProps } from '../../utils';
import { Item } from '@/domain/entity/Item';
import { ValidationError } from '@/domain/error/ValidationError';

describe('Item', () => {
  test('Deve ser criar um item', () => {
    const itemProps = dummyItemProps();
    const item = Item.create(itemProps);
    expect(item.getCreatedAt()).toBeInstanceOf(Date);
    expect(item.getUpdatedAt()).toBeInstanceOf(Date);
    expect(item.getName()).toBe(itemProps.name);
    expect(item.getDescription()).toBe(itemProps.description);
  });

  test('Deve criar item com coordenadas', () => {
    const item = Item.create({
      ...dummyItemProps(),
      latitude: -23.5505,
      longitude: -46.6333,
    });

    expect(item.getLatitude()).toBe(-23.5505);
    expect(item.getLongitude()).toBe(-46.6333);
    expect(item.getCoordinates()).toBeDefined();
  });

  test('Deve lançar erro com latitude inválida', () => {
    expect(() =>
      Item.create({
        ...dummyItemProps(),
        latitude: 91,
        longitude: 0,
      }),
    ).toThrow(ValidationError);
  });

  test('Deve lançar erro com longitude inválida', () => {
    expect(() =>
      Item.create({
        ...dummyItemProps(),
        latitude: 0,
        longitude: 181,
      }),
    ).toThrow(ValidationError);
  });

  test('Item não coletado deve retornar isCollected false', () => {
    const item = Item.create(dummyItemProps());
    expect(item.isCollected()).toBe(false);
    expect(item.getCollectedAt()).toBeUndefined();
    expect(item.getCollectedBy()).toBeUndefined();
  });

  test('Deve coletar um item', () => {
    const item = Item.create(dummyItemProps());
    const userId = 'user-123';

    item.collect(userId);

    expect(item.isCollected()).toBe(true);
    expect(item.getCollectedAt()).toBeInstanceOf(Date);
    expect(item.getCollectedBy()).toBe(userId);
  });

  test('Não deve permitir coletar item já coletado', () => {
    const item = Item.create(dummyItemProps());
    const userId = 'user-123';

    item.collect(userId);

    expect(() => item.collect('user-456')).toThrow(
      'Item has already been collected',
    );
  });

  test('Deve criar item já coletado', () => {
    const collectedAt = new Date();
    const userId = 'user-123';
    const item = Item.create({
      ...dummyItemProps(),
      collectedAt,
      collectedBy: userId,
    });

    expect(item.isCollected()).toBe(true);
    expect(item.getCollectedAt()).toBe(collectedAt);
    expect(item.getCollectedBy()).toBe(userId);
  });
});
