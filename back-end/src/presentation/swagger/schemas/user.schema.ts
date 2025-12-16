import { ApiProperty } from '@nestjs/swagger';
import { ItemSchema } from './item.schema';

export class UserSchema {
  @ApiProperty({
    description: 'ID único do usuário',
    example: '550e8400-e29b-41d4-a716-446655440000',
  })
  id: string;

  @ApiProperty({
    description: 'Nome completo do usuário',
    example: 'João Silva',
  })
  name: string;

  @ApiProperty({
    description: 'Email válido do usuário',
    example: 'joao@email.com',
    format: 'email',
  })
  email: string;

  @ApiProperty({
    description: 'Papel do usuário no sistema',
    example: 'USER',
    enum: ['USER', 'ADMIN'],
  })
  role: string;

  @ApiProperty({
    description: 'URL da foto do usuário',
    example: 'http://localhost:9000/bucket/users/photo.jpg',
    required: false,
  })
  photoUrl?: string;
}

export class UserWithTokenSchema {
  @ApiProperty({
    description: 'Token de autenticação JWT',
    example: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...',
  })
  access_token: string;
}

export class GetUserSchema extends UserSchema {
  @ApiProperty({
    type: [ItemSchema],
    description: 'Itens coletados pelo usuário',
  })
  items: ItemSchema[];
}

export class FetchUsersSchema {
  @ApiProperty({
    type: [UserSchema],
    description: 'Lista de usuários',
  })
  users: UserSchema[];

  @ApiProperty({
    description: 'Total de usuários retornados',
    example: 10,
  })
  total: number;

  @ApiProperty({
    description: 'Número da página atual',
    example: 1,
  })
  page: number;

  @ApiProperty({
    description: 'Quantidade de itens por página',
    example: 10,
  })
  pageLength: number;
}

export class ValidateResetTokenSchema {
  @ApiProperty({
    description: 'Indica se o token é válido',
    example: true,
  })
  valid: boolean;
}

export class MessageSchema {
  @ApiProperty({
    description: 'Mensagem de resposta',
    example: 'Operação realizada com sucesso',
  })
  message: string;
}

export class CollectItemSchema {
  @ApiProperty({
    description: 'ID do item coletado',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  itemId: string;

  @ApiProperty({
    description: 'Nome do item coletado',
    example: 'Tesouro Perdido',
  })
  itemName: string;

  @ApiProperty({
    description: 'Data e hora da coleta',
    example: '2025-12-10T12:00:00.000Z',
  })
  collectedAt: string;

  @ApiProperty({
    description: 'ID do usuário que coletou',
    example: '550e8400-e29b-41d4-a716-446655440000',
  })
  userId: string;
}
