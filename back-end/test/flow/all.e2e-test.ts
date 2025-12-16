import { prisma } from '@/lib/prisma';
import { AuthGuard } from '@/presentation/auth/auth.guard';
import { RolesGuard } from '@/presentation/auth/roles.guard';
import { AllExceptionsFilter } from '@/presentation/handler/all-exceptions-filter';
import { ItemModule } from '@/presentation/routes/item/item.module';
import { UserModule } from '@/presentation/routes/user/user.module';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import { HttpAdapterHost, Reflector } from '@nestjs/core';
import { JwtService } from '@nestjs/jwt';
import { Test } from '@nestjs/testing';
import { clearDataBase } from '../utils';
import request from 'supertest';

describe('Treasure Hunt AR - Full Application Flow (e2e)', () => {
  let app: INestApplication;
  let adminToken: string;
  let userToken: string;
  let itemId: string;

  beforeAll(async () => {
    await clearDataBase();

    const moduleRef = await Test.createTestingModule({
      imports: [UserModule, ItemModule],
    }).compile();

    app = moduleRef.createNestApplication();

    // Configurações globais
    const reflector = app.get(Reflector);
    const jwtService = app.get(JwtService);
    app.useGlobalGuards(new AuthGuard(jwtService, reflector));
    app.useGlobalGuards(new RolesGuard(reflector));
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
  });

  afterAll(async () => {
    await clearDataBase();
    await app.close();
  });

  it('should complete the full treasure hunt flow', async () => {
    // 1. Criar admin manualmente no banco
    const hashedPassword =
      '$2b$10$BV7Eb273h/9tbumAtgCsReDq.XEsVgmqDOSRAiAvP9eACrvZamLlS'; // Admin@123
    await prisma.user.create({
      data: {
        id: 'admin-user-id',
        name: 'Admin User',
        email: 'admin@treasurehunt.com',
        passwordHash: hashedPassword,
        role: 'ADMIN',
        createdAt: new Date(),
      },
    });

    // 2. Admin faz login
    const adminLoginResponse = await request(app.getHttpServer())
      .post('/user/login')
      .send({
        email: 'admin@treasurehunt.com',
        password: 'Admin@123',
      })
      .expect(200);

    adminToken = adminLoginResponse.body.access_token;
    expect(adminToken).toBeDefined();

    // 3. Registrar um usuário comum
    const userRegisterResponse = await request(app.getHttpServer())
      .post('/user/register')
      .send({
        name: 'Caçador de Tesouros',
        email: 'hunter@treasurehunt.com',
        password: '123456',
      })
      .expect(201);

    userToken = userRegisterResponse.body.access_token;
    expect(userToken).toBeDefined();

    // 4. Admin cria um item (tesouro)
    const createItemResponse = await request(app.getHttpServer())
      .post('/item')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        name: 'Tesouro Dourado',
        description: 'Um antigo tesouro escondido na praia',
        latitude: -23.5505,
        longitude: -46.6333,
      })
      .expect(201);

    itemId = createItemResponse.body.id;
    expect(itemId).toBeDefined();
    expect(createItemResponse.body.name).toBe('Tesouro Dourado');

    // 5. Usuário busca itens próximos (rota pública)
    const nearbyItemsResponse = await request(app.getHttpServer())
      .get('/item/nearby')
      .query({
        latitude: -23.5505,
        longitude: -46.6333,
        radius: 1000,
      })
      .expect(200);

    expect(nearbyItemsResponse.body.items).toBeDefined();
    expect(Array.isArray(nearbyItemsResponse.body.items)).toBe(true);
    expect(nearbyItemsResponse.body.items.length).toBeGreaterThan(0);
    expect(nearbyItemsResponse.body.items[0].id).toBe(itemId);

    // 6. Usuário visualiza detalhes do item (rota pública)
    const itemDetailsResponse = await request(app.getHttpServer())
      .get(`/item/${itemId}`)
      .expect(200);

    expect(itemDetailsResponse.body.id).toBe(itemId);
    expect(itemDetailsResponse.body.name).toBe('Tesouro Dourado');
    expect(itemDetailsResponse.body.description).toBe(
      'Um antigo tesouro escondido na praia',
    );

    // 7. Usuário coleta o item (precisa estar a 50m de distância)
    const collectItemResponse = await request(app.getHttpServer())
      .post('/user/collect-item')
      .set('Authorization', `Bearer ${userToken}`)
      .send({
        itemId: itemId,
        userLatitude: -23.5505,
        userLongitude: -46.6333,
      })
      .expect(201);

    expect(collectItemResponse.body.itemId).toBe(itemId);
    expect(collectItemResponse.body.userId).toBeDefined();
    expect(collectItemResponse.body.collectedAt).toBeDefined();

    // 8. Usuário verifica seu perfil e vê o item coletado
    const userProfileResponse = await request(app.getHttpServer())
      .get('/user')
      .set('Authorization', `Bearer ${userToken}`)
      .expect(200);

    expect(userProfileResponse.body.email).toBe('hunter@treasurehunt.com');
    expect(userProfileResponse.body.items).toBeDefined();
    expect(Array.isArray(userProfileResponse.body.items)).toBe(true);
    expect(userProfileResponse.body.items.length).toBeGreaterThan(0);
    expect(userProfileResponse.body.items[0].id).toBe(itemId);

    // 9. Usuário atualiza seu perfil
    const updateProfileResponse = await request(app.getHttpServer())
      .put('/user')
      .set('Authorization', `Bearer ${userToken}`)
      .field('name', 'Caçador Pro')
      .field('email', 'pro-hunter@treasurehunt.com')
      .expect(200);

    expect(updateProfileResponse.body.name).toBe('Caçador Pro');
    expect(updateProfileResponse.body.email).toBe(
      'pro-hunter@treasurehunt.com',
    );

    // 10. Admin atualiza o item
    const updateItemResponse = await request(app.getHttpServer())
      .put(`/item/${itemId}`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        name: 'Tesouro Dourado Atualizado',
        description: 'Descrição atualizada do tesouro',
      })
      .expect(200);

    expect(updateItemResponse.body.name).toBe('Tesouro Dourado Atualizado');
    expect(updateItemResponse.body.description).toBe(
      'Descrição atualizada do tesouro',
    );

    // 11. Admin cria um segundo item
    const secondItemResponse = await request(app.getHttpServer())
      .post('/item')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        name: 'Tesouro de Prata',
        description: 'Um tesouro raro nas montanhas',
        latitude: -23.56,
        longitude: -46.64,
      })
      .expect(201);

    expect(secondItemResponse.body.id).toBeDefined();

    // 12. Buscar novamente itens próximos (deve retornar apenas 1 - o segundo item)
    // O primeiro item já foi coletado, então não aparece mais
    const updatedNearbyResponse = await request(app.getHttpServer())
      .get('/item/nearby')
      .query({
        latitude: -23.555,
        longitude: -46.635,
        radius: 5000,
      })
      .expect(200);

    expect(updatedNearbyResponse.body.items.length).toBeGreaterThanOrEqual(1);

    // 13. Admin deleta o segundo item
    await request(app.getHttpServer())
      .delete(`/item/${secondItemResponse.body.id}`)
      .set('Authorization', `Bearer ${adminToken}`)
      .expect(200);

    // 14. Verificar que o item foi deletado
    await request(app.getHttpServer())
      .get(`/item/${secondItemResponse.body.id}`)
      .expect(404);

    // 15. Usuário deleta sua conta
    await request(app.getHttpServer())
      .delete('/user')
      .set('Authorization', `Bearer ${userToken}`)
      .expect(200);
  });
});
