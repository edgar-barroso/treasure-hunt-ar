import { Coordinates } from '@/domain/valueObject/Coordinates';
import { ValidationError } from '@/domain/error/ValidationError';

describe('Coordinates', () => {
  test('Deve criar coordenadas válidas', () => {
    const coordinates = new Coordinates(-23.5505, -46.6333); // São Paulo
    expect(coordinates.getLatitude()).toBe(-23.5505);
    expect(coordinates.getLongitude()).toBe(-46.6333);
  });

  test('Deve validar latitude mínima', () => {
    expect(() => new Coordinates(-91, 0)).toThrow(ValidationError);
  });

  test('Deve validar latitude máxima', () => {
    expect(() => new Coordinates(91, 0)).toThrow(ValidationError);
  });

  test('Deve validar longitude mínima', () => {
    expect(() => new Coordinates(0, -181)).toThrow(ValidationError);
  });

  test('Deve validar longitude máxima', () => {
    expect(() => new Coordinates(0, 181)).toThrow(ValidationError);
  });

  test('Deve aceitar latitude no limite mínimo', () => {
    const coordinates = new Coordinates(-90, 0);
    expect(coordinates.getLatitude()).toBe(-90);
  });

  test('Deve aceitar latitude no limite máximo', () => {
    const coordinates = new Coordinates(90, 0);
    expect(coordinates.getLatitude()).toBe(90);
  });

  test('Deve aceitar longitude no limite mínimo', () => {
    const coordinates = new Coordinates(0, -180);
    expect(coordinates.getLongitude()).toBe(-180);
  });

  test('Deve aceitar longitude no limite máximo', () => {
    const coordinates = new Coordinates(0, 180);
    expect(coordinates.getLongitude()).toBe(180);
  });

  test('Deve converter para objeto', () => {
    const coordinates = new Coordinates(-23.5505, -46.6333);
    expect(coordinates.toObject()).toEqual({
      latitude: -23.5505,
      longitude: -46.6333,
    });
  });

  test('Deve converter para string', () => {
    const coordinates = new Coordinates(-23.5505, -46.6333);
    expect(coordinates.toString()).toBe('-23.5505, -46.6333');
  });
});
