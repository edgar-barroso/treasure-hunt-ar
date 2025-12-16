import { AuthGuard } from '@/presentation/auth/auth.guard';
import { AllExceptionsFilter } from '@/presentation/handler/all-exceptions-filter';
import { ItemModule } from '@/presentation/routes/item/item.module';
import { UserModule } from '@/presentation/routes/user/user.module';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import { HttpAdapterHost, Reflector } from '@nestjs/core';
import { JwtService } from '@nestjs/jwt';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { clearDataBase } from '../utils';
import { prisma } from '@/lib/prisma';

let app: INestApplication;

beforeAll(async () => {
  await clearDataBase();
});

afterAll(async () => {
  await clearDataBase();
});

describe('ItemController (e2e)', () => {
  let itemId: string;
  let adminToken: string;

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [ItemModule, UserModule],
    }).compile();

    app = moduleRef.createNestApplication();

    const reflector = app.get(Reflector);
    app.useGlobalGuards(new AuthGuard(app.get(JwtService), reflector));
    const { httpAdapter } = app.get(HttpAdapterHost);
    app.useGlobalFilters(new AllExceptionsFilter(httpAdapter));
    app.useGlobalPipes(
      new ValidationPipe({
        transform: true,
        transformOptions: {
          enableImplicitConversion: true,
        },
      }),
    );

    await app.init();

    // Criar usuário admin manualmente no banco
    const hashedPassword = '$2b$10$BV7Eb273h/9tbumAtgCsReDq.XEsVgmqDOSRAiAvP9eACrvZamLlS'; // Admin@123
    await prisma.user.create({
      data: {
        id: '123e4567-e89b-12d3-a456-426614174000',
        name: 'Admin User',
        email: 'admin@test.com',
        passwordHash: hashedPassword,
        role: 'ADMIN',
        createdAt: new Date(),
      },
    });

    // Fazer login com o admin para obter o token
    const loginResponse = await request(app.getHttpServer())
      .post('/user/login')
      .send({
        email: 'admin@test.com',
        password: 'Admin@123',
      })
      .expect(200);

    adminToken = loginResponse.body.access_token;

    if (!adminToken) {
      throw new Error('Failed to get admin token');
    }
  });

  afterAll(async () => {
    await app.close();
  });

  it('/POST item - Deve criar um novo item', async () => {
    const input = {
      name: 'Tesouro Perdido',
      description: 'Um tesouro antigo escondido nas montanhas',
      latitude: -23.5505,
      longitude: -46.6333,
    };

    const response = await request(app.getHttpServer())
      .post('/item')
      .set('Authorization', `Bearer ${adminToken}`)
      .send(input)
      .expect(201);

    expect(response.body.id).toBeDefined();
    expect(response.body.name).toBe(input.name);
    expect(response.body.description).toBe(input.description);
    expect(response.body.latitude).toBe(input.latitude);
    expect(response.body.longitude).toBe(input.longitude);

    itemId = response.body.id;
  });

  it('/GET item/:id - Deve buscar um item por ID (rota pública)', async () => {
    const response = await request(app.getHttpServer())
      .get(`/item/${itemId}`)
      .expect(200);

    expect(response.body.id).toBe(itemId);
    expect(response.body.name).toBe('Tesouro Perdido');
  });

  it('/GET item/:id - Deve retornar 404 para item não existente', async () => {
    const fakeId = '123e4567-e89b-12d3-a456-000000000000';

    await request(app.getHttpServer())
      .get(`/item/${fakeId}`)
      .expect(404);
  });

  it('/GET item/nearby - Deve buscar itens próximos (rota pública)', async () => {
    const response = await request(app.getHttpServer())
      .get('/item/nearby')
      .query({
        latitude: -23.5505,
        longitude: -46.6333,
        radius: 1000,
      })
      .expect(200);

    expect(response.body.items).toBeDefined();
    expect(Array.isArray(response.body.items)).toBe(true);
    expect(response.body.items.length).toBeGreaterThan(0);
  });

  it('/GET item/nearby - Deve retornar lista vazia para local distante', async () => {
    const response = await request(app.getHttpServer())
      .get('/item/nearby')
      .query({
        latitude: 0,
        longitude: 0,
        radius: 100,
      })
      .expect(200);

    expect(response.body.items).toBeDefined();
    expect(Array.isArray(response.body.items)).toBe(true);
    expect(response.body.items.length).toBe(0);
  });

  it('/PUT item/:id - Deve atualizar um item', async () => {
    const updateData = {
      name: 'Tesouro Atualizado',
      description: 'Descrição atualizada',
    };

    const response = await request(app.getHttpServer())
      .put(`/item/${itemId}`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send(updateData)
      .expect(200);

    expect(response.body.id).toBe(itemId);
    expect(response.body.name).toBe(updateData.name);
    expect(response.body.description).toBe(updateData.description);
  });

  it('/PUT item/:id - Deve retornar 404 ao atualizar item não existente', async () => {
    const fakeId = '123e4567-e89b-12d3-a456-000000000000';

    await request(app.getHttpServer())
      .put(`/item/${fakeId}`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        name: 'Teste',
      })
      .expect(404);
  });

  it('/DELETE item/:id - Deve deletar um item', async () => {
    await request(app.getHttpServer())
      .delete(`/item/${itemId}`)
      .set('Authorization', `Bearer ${adminToken}`)
      .expect(200);

    // Verificar se foi deletado
    await request(app.getHttpServer())
      .get(`/item/${itemId}`)
      .set('Authorization', `Bearer ${adminToken}`)
      .expect(404);
  });

  it('/DELETE item/:id - Deve retornar 404 ao deletar item não existente', async () => {
    const fakeId = '123e4567-e89b-12d3-a456-000000000000';

    await request(app.getHttpServer())
      .delete(`/item/${fakeId}`)
      .set('Authorization', `Bearer ${adminToken}`)
      .expect(404);
  });
});
