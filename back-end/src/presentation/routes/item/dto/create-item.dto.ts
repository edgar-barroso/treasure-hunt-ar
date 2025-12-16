import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsNumber, IsString } from 'class-validator';

export class CreateItemDto {
  @ApiProperty({
    description: 'Nome do item/tesouro',
    example: 'Tesouro Perdido',
  })
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiProperty({
    description: 'Descrição detalhada do item',
    example: 'Um tesouro antigo escondido nas montanhas',
  })
  @IsString()
  @IsNotEmpty()
  description: string;

  @ApiProperty({
    description: 'Latitude da localização do item',
    example: -23.5505,
    type: Number,
  })
  @IsNumber()
  @IsNotEmpty()
  latitude: number;

  @ApiProperty({
    description: 'Longitude da localização do item',
    example: -46.6333,
    type: Number,
  })
  @IsNumber()
  @IsNotEmpty()
  longitude: number;
}
