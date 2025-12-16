<p align="center">
  <a href="http://nestjs.com/" target="blank"><img src="https://nestjs.com/img/logo-small.svg" width="120" alt="Nest Logo" /></a>
</p>

[circleci-image]: https://img.shields.io/circleci/build/github/nestjs/nest/master?token=abc123def456
[circleci-url]: https://circleci.com/gh/nestjs/nest

  <p align="center">A progressive <a href="http://nodejs.org" target="_blank">Node.js</a> framework for building efficient and scalable server-side applications.</p>
    <p align="center">
<a href="https://www.npmjs.com/~nestjscore" target="_blank"><img src="https://img.shields.io/npm/v/@nestjs/core.svg" alt="NPM Version" /></a>
<a href="https://www.npmjs.com/~nestjscore" target="_blank"><img src="https://img.shields.io/npm/l/@nestjs/core.svg" alt="Package License" /></a>
<a href="https://www.npmjs.com/~nestjscore" target="_blank"><img src="https://img.shields.io/npm/dm/@nestjs/common.svg" alt="NPM Downloads" /></a>
<a href="https://circleci.com/gh/nestjs/nest" target="_blank"><img src="https://img.shields.io/circleci/build/github/nestjs/nest/master" alt="CircleCI" /></a>
<a href="https://discord.gg/G7Qnnhy" target="_blank"><img src="https://img.shields.io/badge/discord-online-brightgreen.svg" alt="Discord"/></a>
<a href="https://opencollective.com/nest#backer" target="_blank"><img src="https://opencollective.com/nest/backers/badge.svg" alt="Backers on Open Collective" /></a>
<a href="https://opencollective.com/nest#sponsor" target="_blank"><img src="https://opencollective.com/nest/sponsors/badge.svg" alt="Sponsors on Open Collective" /></a>
  <a href="https://paypal.me/kamilmysliwiec" target="_blank"><img src="https://img.shields.io/badge/Donate-PayPal-ff3f59.svg" alt="Donate us"/></a>
    <a href="https://opencollective.com/nest#sponsor"  target="_blank"><img src="https://img.shields.io/badge/Support%20us-Open%20Collective-41B883.svg" alt="Support us"></a>
  <a href="https://twitter.com/nestframework" target="_blank"><img src="https://img.shields.io/twitter/follow/nestframework.svg?style=social&label=Follow" alt="Follow us on Twitter"></a>
</p>
  <!--[![Backers on Open Collective](https://opencollective.com/nest/backers/badge.svg)](https://opencollective.com/nest#backer)
  [![Sponsors on Open Collective](https://opencollective.com/nest/sponsors/badge.svg)](https://opencollective.com/nest#sponsor)-->

## Description

[Nest](https://github.com/nestjs/nest) framework TypeScript starter repository.

## Stack Tecnológico

- **Framework**: NestJS 11
- **Linguagem**: TypeScript 5
- **ORM**: Prisma 7
- **Banco de Dados**: PostgreSQL + PostGIS
- **Cache**: Redis
- **Storage**: MinIO (S3-compatible)
- **Autenticação**: JWT
- **Validação**: class-validator + Zod
- **Documentação**: Swagger/OpenAPI
- **Testes**: Jest + Supertest
- **Email**: NodeMailer

## Quick Start

```bash
# 1. Instalar dependências
npm install

# 2. Copiar .env.example para .env
cp .env.example .env

# 3. Iniciar serviços Docker (PostgreSQL, Redis, MinIO)
docker-compose up -d

# 4. Executar migrations do Prisma
npx prisma migrate dev

# 5. (Opcional) Popular banco com dados de exemplo
npx prisma db seed

# 6. Iniciar o servidor em modo desenvolvimento
npm run dev

# 7. Acessar documentação da API
# http://localhost:3001/api/docs
```

## Features

### 🏗️ Arquitetura
- Clean Architecture (Domain, Application, Infrastructure, Presentation)
- Repository Pattern
- Factory Pattern
- Use Cases para lógica de negócio
- Value Objects para validação de domínio

### 📸 Photo Upload
- Upload de fotos de perfil no registro e atualização de usuários
- Armazenamento em MinIO (S3-compatible)
- Validação centralizada via `PhotoUploadInterceptor`
- Tipos aceitos: JPG, JPEG, PNG, GIF
- Tamanho máximo: 5MB
- Bucket criado automaticamente em dev/test
- URLs pré-assinadas para acesso seguro

### 🗄️ Cache com Redis
- Cache de consultas geográficas (nearby items)
- TTL de 30 segundos
- Coordenadas arredondadas para melhor reuso
- Integração via cache-manager

### 🗺️ PostGIS
- Consultas geoespaciais otimizadas com PostGIS
- Índice GIST para performance
- Busca de itens próximos por raio (default: 500m)
- Suporte a coordenadas geográficas

### 🔐 Autenticação JWT
- Login e registro de usuários
- Guards para proteção de rotas
- Roles (ADMIN/USER)
- Recuperação de senha via email
  - Fluxo: forget-password → validate-reset-token → reset-password

### 👥 Sistema de Usuários
- CRUD completo de usuários
- Coleta de itens pelos usuários
- Paginação de listagem
- Validação de dados com class-validator

## Project setup

```bash
$ npm install
```

### Prisma Setup

```bash
# Gerar o Prisma Client
$ npx prisma generate

# Executar migrations
$ npx prisma migrate dev

# Seed (popular banco com dados iniciais)
$ npx prisma db seed

# Abrir Prisma Studio (visualizar dados)
$ npx prisma studio
```

### Docker Services

```bash
# Iniciar todos os serviços (PostgreSQL com PostGIS + Redis + MinIO + Adminer)
$ docker-compose up -d

# Parar todos os serviços
$ docker-compose down

# Parar e remover volumes (limpa dados)
$ docker-compose down -v
```

**Serviços disponíveis:**
- **PostgreSQL (PostGIS)**: localhost:5432 - Banco de dados com extensão geoespacial
- **Redis**: localhost:6379 - Cache em memória
- **MinIO**: localhost:9000 - Armazenamento S3-compatible
  - Console: http://localhost:9001
  - User: minioadmin
  - Password: minioadmin
- **Adminer**: http://localhost:8080 - Interface web para gerenciar o PostgreSQL

## Compile and run the project

```bash
# development
$ npm run start

# watch mode (desenvolvimento)
$ npm run dev

# debug mode
$ npm run start:debug

# production mode
$ npm run start:prod

# build
$ npm run build
```

## Run tests

```bash
# unit tests
$ npm run test

# unit tests (watch mode)
$ npm run test:unit

# integration tests (watch mode)
$ npm run test:integration

# all tests (watch mode)
$ npm run test:all

# e2e tests (requires Docker services running)
$ npm run test:e2e

# flow tests (end-to-end completo)
$ npm run test:e2e-flow

# test coverage
$ npm run test:cov

# load tests
$ npm run test:load
```

## Linting e Formatação

```bash
# Executar linter
$ npm run lint

# Formatar código
$ npm run format
```

## API Documentation

Acesse [http://localhost:3001/api/docs](http://localhost:3001/api/docs) para ver a documentação Swagger interativa.

### Endpoints Principais

#### Usuários
- `POST /user/register` - Registrar usuário (aceita multipart/form-data com foto opcional)
- `POST /user/login` - Login
- `GET /user` - Obter usuário atual (autenticado)
- `GET /user/:page` - Listar usuários paginados (autenticado)
- `PUT /user` - Atualizar usuário (aceita multipart/form-data com foto opcional, autenticado)
- `DELETE /user` - Deletar conta (autenticado)
- `POST /user/collect-item` - Coletar um item (autenticado)
- `POST /user/forget-password` - Iniciar recuperação de senha
- `POST /user/validate-reset-token` - Validar token de recuperação
- `POST /user/reset-password` - Redefinir senha com token

#### Itens
- `POST /item` - Criar item (requer role ADMIN)
- `GET /item/nearby?latitude={lat}&longitude={lng}&radius={meters}` - Buscar itens próximos (público, com cache)
- `GET /item/:id` - Obter item por ID (público)
- `GET /item/page/:page` - Listar todos os itens paginados (requer role ADMIN)
- `PUT /item/:id` - Atualizar item (requer role ADMIN)
- `DELETE /item/:id` - Deletar item (requer role ADMIN)

### Upload de Fotos

Ambos endpoints de registro e atualização aceitam upload de fotos via `multipart/form-data`:

```bash
# Registro com foto
curl -X POST http://localhost:3001/user/register \
  -F "name=João Silva" \
  -F "email=joao@email.com" \
  -F "password=SenhaForte123!" \
  -F "photo=@/caminho/para/foto.jpg"

# Atualizar com nova foto
curl -X PUT http://localhost:3001/user \
  -H "Authorization: Bearer {token}" \
  -F "name=João Silva" \
  -F "email=joao.novo@email.com" \
  -F "photo=@/caminho/para/nova-foto.jpg"
```

**Validações:**
- ✅ Tipos: JPG, JPEG, PNG, GIF
- ✅ Tamanho máximo: 5MB
- ✅ Campo opcional

**Implementação:**
O `PhotoUploadInterceptor` ([src/presentation/interceptors/photo-upload.interceptor.ts](src/presentation/interceptors/photo-upload.interceptor.ts)) centraliza a validação e é reutilizado em ambos endpoints.

### Exemplos de Requisições

#### Registrar Usuário
```bash
curl -X POST http://localhost:3001/user/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "João Silva",
    "email": "joao@email.com",
    "password": "SenhaForte123!"
  }'
```

#### Login
```bash
curl -X POST http://localhost:3001/user/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "joao@email.com",
    "password": "SenhaForte123!"
  }'
```

#### Buscar Itens Próximos
```bash
# Busca itens em um raio de 1000 metros
curl -X GET "http://localhost:3001/item/nearby?latitude=-23.5505&longitude=-46.6333&radius=1000"
```

#### Coletar Item
```bash
curl -X POST http://localhost:3001/user/collect-item \
  -H "Authorization: Bearer {token}" \
  -H "Content-Type: application/json" \
  -d '{
    "itemId": "item-uuid-here"
  }'
```

#### Criar Item (Admin)
```bash
curl -X POST http://localhost:3001/item \
  -H "Authorization: Bearer {admin-token}" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Tesouro Raro",
    "description": "Um tesouro escondido no centro da cidade",
    "latitude": -23.5505,
    "longitude": -46.6333
  }'
```

## Arquitetura do Projeto

O projeto segue os princípios de **Clean Architecture** e **Domain-Driven Design**:

```
src/
├── domain/              # Regras de negócio puras
│   ├── entity/          # Entidades do domínio (User, Item)
│   ├── valueObject/     # Value Objects (Email, Password, Coordinates)
│   ├── repository/      # Interfaces de repositório
│   └── service/         # Serviços de domínio
├── application/         # Casos de uso e lógica de aplicação
│   ├── usecase/         # Use Cases (CreateUser, CollectItem, etc.)
│   ├── query/           # Queries (FetchItems, FetchNearbyItems)
│   ├── dao/             # Data Access Objects
│   └── service/         # Serviços de aplicação
├── infra/               # Implementações de infraestrutura
│   ├── repository/      # Implementações de repositório (Prisma, InMemory)
│   ├── dao/             # Implementações de DAO
│   └── service/         # Serviços externos (Email, Storage)
└── presentation/        # Camada de apresentação
    ├── routes/          # Controllers (User, Item)
    ├── auth/            # Guards e decorators de autenticação
    ├── interceptors/    # Interceptors (Upload, Transform)
    └── swagger/         # Documentação OpenAPI
```

### Camadas

- **Domain**: Lógica de negócio pura, sem dependências externas
- **Application**: Orquestra os casos de uso, coordena operações entre entidades
- **Infrastructure**: Implementações técnicas (banco de dados, APIs externas, cache)
- **Presentation**: Controllers REST, validação de entrada, autenticação

## Segurança

- **JWT Authentication**: Tokens seguros para autenticação stateless
- **Role-based Access Control (RBAC)**: Guards customizados para verificação de roles
- **Password Hashing**: Bcrypt para hash de senhas
- **Validation**: class-validator e class-transformer para validação de DTOs
- **Throttling**: Rate limiting para prevenir abuso de APIs
- **Compression**: Compressão de respostas HTTP
- **CORS**: Configurável para controle de acesso
- **Environment Variables**: Variáveis sensíveis isoladas em .env

## Testes

O projeto possui cobertura abrangente de testes:

```
test/
├── unit/                # Testes unitários (entities, value objects, services)
├── integration/         # Testes de integração (use cases, queries)
├── e2e/                 # Testes end-to-end por controller
├── flow/                # Testes de fluxos completos
└── load/                # Testes de carga (performance PostGIS)
```

## Environment Variables

```env
# Server
NODE_ENV=dev
PORT=3001

# Database
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/treasure_hunt"

# Redis
REDIS_HOST=localhost
REDIS_PORT=6379

# MinIO (S3)
S3_ENDPOINT=http://localhost:9000
S3_REGION=us-east-1
S3_ACCESS_KEY=minioadmin
S3_SECRET_KEY=minioadmin

# JWT
JWT_SECRET_KEY=your-secret-key

# Email (NodeMailer)
EMAIL=your-email@gmail.com
PASSWORD=your-app-password

# Pagination & Features
MAX_PAGE_LENGTH=10
ITEM_FETCH_RADIUS_IN_METERS=500
```

## Deployment

When you're ready to deploy your NestJS application to production, there are some key steps you can take to ensure it runs as efficiently as possible. Check out the [deployment documentation](https://docs.nestjs.com/deployment) for more information.

If you are looking for a cloud-based platform to deploy your NestJS application, check out [Mau](https://mau.nestjs.com), our official platform for deploying NestJS applications on AWS. Mau makes deployment straightforward and fast, requiring just a few simple steps:

```bash
$ npm install -g @nestjs/mau
$ mau deploy
```

With Mau, you can deploy your application in just a few clicks, allowing you to focus on building features rather than managing infrastructure.

## Resources

Check out a few resources that may come in handy when working with NestJS:

- Visit the [NestJS Documentation](https://docs.nestjs.com) to learn more about the framework.
- For questions and support, please visit our [Discord channel](https://discord.gg/G7Qnnhy).
- To dive deeper and get more hands-on experience, check out our official video [courses](https://courses.nestjs.com/).
- Deploy your application to AWS with the help of [NestJS Mau](https://mau.nestjs.com) in just a few clicks.
- Visualize your application graph and interact with the NestJS application in real-time using [NestJS Devtools](https://devtools.nestjs.com).
- Need help with your project (part-time to full-time)? Check out our official [enterprise support](https://enterprise.nestjs.com).
- To stay in the loop and get updates, follow us on [X](https://x.com/nestframework) and [LinkedIn](https://linkedin.com/company/nestjs).
- Looking for a job, or have a job to offer? Check out our official [Jobs board](https://jobs.nestjs.com).

## Support

Nest is an MIT-licensed open source project. It can grow thanks to the sponsors and support by the amazing backers. If you'd like to join them, please [read more here](https://docs.nestjs.com/support).

## Stay in touch

- Author - [Kamil Myśliwiec](https://twitter.com/kammysliwiec)
- Website - [https://nestjs.com](https://nestjs.com/)
- Twitter - [@nestframework](https://twitter.com/nestframework)

## License

Nest is [MIT licensed](https://github.com/nestjs/nest/blob/master/LICENSE).
