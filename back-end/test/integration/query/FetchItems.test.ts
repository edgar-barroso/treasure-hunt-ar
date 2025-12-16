import {
  FetchNearbyItems,
  FetchNearbyItemsInput,
} from '@/application/query/FetchNearbyItems';
import { ItemDAO } from '@/application/dao/ItemDAO';

// Mock do ItemDAO
class MockItemDAO implements ItemDAO {
  private items: {
    id: string;
    name: string;
    description: string;
    latitude: number;
    longitude: number;
  }[] = [];

  setItems(
    items: {
      id: string;
      name: string;
      description: string;
      latitude: number;
      longitude: number;
    }[],
  ) {
    this.items = items;
  }

  async findByCoordinate(
    latitude: number,
    longitude: number,
    radiusInMeters: number,
  ): Promise<
    {
      id: string;
      name: string;
      description: string;
      latitude: number;
      longitude: number;
    }[]
  > {
    // Mock: retorna todos os items (em um caso real, filtraria por raio)
    return this.items;
  }

  async findAll(
    page: number,
    pageLength: number,
  ): Promise<
    {
      id: string;
      name: string;
      description: string;
      latitude: number;
      longitude: number;
    }[]
  > {
    const start = (page - 1) * pageLength;
    return this.items.slice(start, start + pageLength);
  }

  async countAll(): Promise<number> {
    return this.items.length;
  }
}

let sut: FetchNearbyItems;
let itemDAO: MockItemDAO;

beforeEach(() => {
  itemDAO = new MockItemDAO();
  sut = new FetchNearbyItems(itemDAO);
});

describe('FetchItems', () => {
  test('Deve buscar items próximos às coordenadas', async () => {
    const mockItems = [
      {
        id: '1',
        name: 'Espada Lendária',
        description: 'Uma espada poderosa',
        latitude: -23.5505,
        longitude: -46.6333,
      },
      {
        id: '2',
        name: 'Poção de Vida',
        description: 'Restaura 50 HP',
        latitude: -23.551,
        longitude: -46.634,
      },
    ];
    itemDAO.setItems(mockItems);

    const input: FetchNearbyItemsInput = {
      latitude: -23.5505,
      longitude: -46.6333,
    };

    const output = await sut.execute(input);

    expect(output.items).toEqual(mockItems);
    expect(output.items).toHaveLength(2);
  });

  test('Deve retornar lista vazia quando não há items próximos', async () => {
    itemDAO.setItems([]);

    const input: FetchNearbyItemsInput = {
      latitude: -23.5505,
      longitude: -46.6333,
    };

    const output = await sut.execute(input);

    expect(output.items).toEqual([]);
    expect(output.items).toHaveLength(0);
  });

  test('Deve aceitar coordenadas variadas', async () => {
    const mockItems = [
      {
        id: '1',
        name: 'Item Norte',
        description: 'No polo norte',
        latitude: 90,
        longitude: 0,
      },
    ];
    itemDAO.setItems(mockItems);

    const input: FetchNearbyItemsInput = {
      latitude: 90,
      longitude: 0,
    };

    const output = await sut.execute(input);

    expect(output.items).toHaveLength(1);
  });
});
