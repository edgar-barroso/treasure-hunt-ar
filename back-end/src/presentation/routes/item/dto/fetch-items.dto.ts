import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsNumber, IsOptional } from 'class-validator';
import { Type } from 'class-transformer';

export class FetchItemsDto {
  @ApiProperty({
    description: 'Latitude da posição atual',
    example: -23.5505,
    type: Number,
  })
  @Type(() => Number)
  @IsNumber()
  @IsNotEmpty()
  latitude: number;

  @ApiProperty({
    description: 'Longitude da posição atual',
    example: -46.6333,
    type: Number,
  })
  @Type(() => Number)
  @IsNumber()
  @IsNotEmpty()
  longitude: number;

  @ApiProperty({
    description: 'Raio de busca em metros (default: 500m)',
    example: 1000,
    type: Number,
    required: false,
  })
  @Type(() => Number)
  @IsNumber()
  @IsOptional()
  radius?: number;
}
