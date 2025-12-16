import { ApiProperty } from '@nestjs/swagger';
import { IsOptional, IsString, IsNumber } from 'class-validator';

export class UpdateItemDto {
  @ApiProperty({
    description: 'Novo nome do item',
    example: 'Tesouro Perdido Atualizado',
    required: false,
  })
  @IsString()
  @IsOptional()
  name?: string;

  @ApiProperty({
    description: 'Nova descrição do item',
    example: 'Descrição atualizada',
    required: false,
  })
  @IsString()
  @IsOptional()
  description?: string;

  @ApiProperty({
    description: 'Nova latitude',
    example: -23.5505,
    type: Number,
    required: false,
  })
  @IsNumber()
  @IsOptional()
  latitude?: number;

  @ApiProperty({
    description: 'Nova longitude',
    example: -46.6333,
    type: Number,
    required: false,
  })
  @IsNumber()
  @IsOptional()
  longitude?: number;
}
