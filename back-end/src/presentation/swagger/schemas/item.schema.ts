import { ApiProperty } from '@nestjs/swagger';

export class ItemSchema {
  @ApiProperty({
    description: 'ID único do item',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  id: string;

  @ApiProperty({
    description: 'Nome do item/tesouro',
    example: 'Tesouro Perdido',
  })
  name: string;

  @ApiProperty({
    description: 'Descrição detalhada do item',
    example: 'Um tesouro antigo escondido nas montanhas',
  })
  description: string;

  @ApiProperty({
    description: 'Latitude da localização do item',
    example: -23.5505,
    type: Number,
  })
  latitude: number;

  @ApiProperty({
    description: 'Longitude da localização do item',
    example: -46.6333,
    type: Number,
  })
  longitude: number;
}

export class FetchItemsSchema {
  @ApiProperty({
    type: [ItemSchema],
    description: 'Lista de itens',
  })
  items: ItemSchema[];

  @ApiProperty({
    description: 'Total de itens retornados',
    example: 10,
    required: false,
  })
  total?: number;

  @ApiProperty({
    description: 'Número da página atual',
    example: 1,
    required: false,
  })
  page?: number;

  @ApiProperty({
    description: 'Quantidade de itens por página',
    example: 10,
    required: false,
  })
  pageLength?: number;
}
