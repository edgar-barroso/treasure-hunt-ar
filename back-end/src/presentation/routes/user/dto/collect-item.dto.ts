import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsNumber, IsString } from 'class-validator';
import { Type } from 'class-transformer';

export class CollectItemDto {
  @ApiProperty({
    description: 'ID único do item a ser coletado',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @IsString()
  @IsNotEmpty()
  itemId: string;

  @ApiProperty({
    description: 'Latitude da posição atual do usuário',
    example: -23.5505,
    type: Number,
  })
  @Type(() => Number)
  @IsNumber()
  @IsNotEmpty()
  userLatitude: number;

  @ApiProperty({
    description: 'Longitude da posição atual do usuário',
    example: -46.6333,
    type: Number,
  })
  @Type(() => Number)
  @IsNumber()
  @IsNotEmpty()
  userLongitude: number;
}
