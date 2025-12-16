# 🏴‍☠️ Treasure Hunt AR

Uma plataforma de caça ao tesouro digital com realidade aumentada onde empresas criam desafios com prêmios virtuais escondidos em locais físicos. Os usuários caçam os prêmios através de um aplicativo web com mapa interativo e podem resgatá-los em lojas físicas.

![Version](https://img.shields.io/badge/version-1.0.0-blue.svg)
![License](https://img.shields.io/badge/license-MIT-green.svg)
![Node](https://img.shields.io/badge/node-%3E%3D20.0.0-brightgreen.svg)
![TypeScript](https://img.shields.io/badge/TypeScript-5.0-blue.svg)
![NestJS](https://img.shields.io/badge/NestJS-11-red.svg)
![Next.js](https://img.shields.io/badge/Next.js-16-black.svg)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-16-blue.svg)
![Redis](https://img.shields.io/badge/Redis-7-red.svg)

## 📋 Índice

- [Visão Geral](#-visão-geral)
- [Arquitetura](#-arquitetura)
- [Tecnologias](#-tecnologias)
- [Quick Start](#-quick-start)
- [Estrutura do Projeto](#-estrutura-do-projeto)
- [Features](#-features)
- [Configuração](#-configuração)
- [Desenvolvimento](#-desenvolvimento)
- [Deploy](#-deploy)
- [Contribuindo](#-contribuindo)
- [Licença](#-licença)

## 🎯 Visão Geral

Treasure Hunt AR é uma solução completa de gamificação para empresas que desejam engajar clientes através de caça ao tesouro digital. A plataforma combina geolocalização, mapas interativos e gestão de usuários para criar experiências únicas.

### Casos de Uso

- **Eventos e Festivais**: Crie caças ao tesouro em eventos para engajar participantes
- **Turismo**: Guie turistas por pontos de interesse com desafios interativos
- **Marketing**: Lance campanhas promocionais com prêmios escondidos pela cidade
- **Educação**: Crie experiências de aprendizado gamificadas baseadas em localização

### Principais Funcionalidades

- 🗺️ **Mapa Interativo**: Visualização de itens próximos usando Leaflet
- 📍 **Busca Geoespacial**: Localização de tesouros usando PostGIS e raio customizável
- 🎯 **Sistema de Coleta**: Usuários coletam itens e acumulam conquistas
- 👥 **Gestão de Usuários**: Autenticação JWT com roles (USER/ADMIN)
- 📸 **Upload de Fotos**: Fotos de perfil armazenadas em MinIO S3
- 🔐 **Recuperação de Senha**: Sistema completo via email
- ⚡ **Cache Inteligente**: Redis para otimização de consultas geográficas
- 📱 **Responsive Design**: Interface otimizada para mobile e desktop
- 🎨 **UI Moderna**: Design com Tailwind CSS

## 🏗️ Arquitetura

O projeto segue uma arquitetura monorepo com back-end e front-end separados:

```
treasure-hunt-ar/
├── back-end/          # API REST com NestJS
│   ├── src/
│   │   ├── domain/           # Entidades e regras de negócio
│   │   ├── application/      # Casos de uso
│   │   ├── infra/            # Implementações técnicas
│   │   └── presentation/     # Controllers e rotas
│   └── prisma/               # Schema e migrations
│
└── front-end/         # App Web com Next.js
    ├── app/                  # Rotas e páginas
    ├── components/           # Componentes React
    └── lib/                  # Utilitários e API client
```

### Diagrama de Arquitetura

```
┌─────────────┐      ┌──────────────┐      ┌─────────────┐
│  Next.js    │─────▶│   NestJS     │─────▶│ PostgreSQL  │
│  Front-end  │      │   Back-end   │      │  + PostGIS  │
└─────────────┘      └──────────────┘      └─────────────┘
                            │
                ┌───────────┼───────────┐
                │           │           │
         ┌──────▼────┐ ┌───▼────┐ ┌───▼────┐
         │   Redis   │ │ MinIO  │ │ SMTP   │
         │  (Cache)  │ │  (S3)  │ │(Email) │
         └───────────┘ └────────┘ └────────┘
```

## 🛠️ Tecnologias

### Back-end

- **Framework**: NestJS 11
- **Linguagem**: TypeScript 5
- **ORM**: Prisma 7
- **Database**: PostgreSQL 16 + PostGIS
- **Cache**: Redis 7
- **Storage**: MinIO (S3-compatible)
- **Autenticação**: JWT
- **Validação**: class-validator + Zod
- **Documentação**: Swagger/OpenAPI
- **Testes**: Jest + Supertest
- **Email**: NodeMailer

### Front-end

- **Framework**: Next.js 16 (App Router)
- **Linguagem**: TypeScript 5
- **UI**: Tailwind CSS 4
- **Mapas**: Leaflet + React Leaflet
- **3D**: Three.js + React Three Fiber
- **Requisições**: Fetch API nativa

## 🚀 Quick Start

### Pré-requisitos

- Node.js 20+ e npm
- Docker e Docker Compose
- Git

### Instalação Rápida

```bash
# 1. Clonar repositório
git clone https://github.com/seu-usuario/treasure-hunt-ar.git
cd treasure-hunt-ar

# 2. Configurar back-end
cd back-end
npm install
cp .env.example .env
# Edite o .env com suas configurações

# 3. Iniciar serviços Docker
docker-compose up -d

# 4. Executar migrations
npx prisma migrate dev
npx prisma db seed  # (opcional) popula dados de exemplo

# 5. Iniciar back-end
npm run dev  # Roda em http://localhost:3001

# 6. Em outro terminal, configurar front-end
cd ../front-end
npm install

# 7. Criar .env.local (opcional)
echo "NEXT_PUBLIC_API_URL=http://localhost:3001" > .env.local

# 8. Iniciar front-end
npm run dev  # Roda em http://localhost:3000
```

### Acessar a Aplicação

- **Front-end**: http://localhost:3000
- **API Docs (Swagger)**: http://localhost:3001/api/docs
- **MinIO Console**: http://localhost:9001 (minioadmin/minioadmin)
- **Adminer (DB)**: http://localhost:8080

## 📁 Estrutura do Projeto

### Back-end (Clean Architecture)

```
back-end/src/
├── domain/              # Camada de Domínio
│   ├── entity/          # User, Item
│   ├── valueObject/     # Email, Password, Coordinates
│   └── repository/      # Interfaces de repositório
│
├── application/         # Camada de Aplicação
│   ├── usecase/         # CreateUser, CollectItem, etc.
│   ├── query/           # FetchItems, FetchNearbyItems
│   └── dao/             # Data Access Objects
│
├── infra/               # Camada de Infraestrutura
│   ├── repository/      # Implementações Prisma/InMemory
│   ├── service/         # Email, Storage (MinIO)
│   └── dao/             # Implementações DAO
│
└── presentation/        # Camada de Apresentação
    ├── routes/          # Controllers (User, Item)
    ├── auth/            # Guards, Decorators
    ├── interceptors/    # Upload, Transform
    └── swagger/         # Schemas OpenAPI
```

### Front-end (Next.js App Router)

```
front-end/
├── app/                 # Rotas e páginas
│   ├── (auth)/          # Login, Register
│   ├── admin/           # Dashboard admin
│   ├── items/           # Mapa de caça
│   └── profile/         # Perfil do usuário
│
├── components/          # Componentes reutilizáveis
│   ├── MapView.tsx      # Mapa principal
│   ├── LocationPicker.tsx
│   └── TestMapView.tsx
│
└── lib/                 # Utilitários
    └── api.ts           # Cliente HTTP
```

## ✨ Features

### Para Usuários

- ✅ Registro e login com autenticação JWT
- ✅ Upload de foto de perfil (JPG, PNG, GIF, max 5MB)
- ✅ Visualização de mapa interativo com itens próximos
- ✅ Busca de tesouros por geolocalização
- ✅ Sistema de coleta de itens
- ✅ Perfil com itens coletados
- ✅ Recuperação de senha via email

### Para Administradores

- ✅ Dashboard administrativo
- ✅ CRUD completo de itens
- ✅ Listagem e gestão de usuários
- ✅ Definição de localização no mapa
- ✅ Controle de acesso baseado em roles

### Técnicas

- ✅ Busca geoespacial otimizada com PostGIS
- ✅ Cache Redis com TTL de 30s
- ✅ Upload de arquivos para MinIO S3
- ✅ Validação de dados com class-validator
- ✅ Documentação Swagger completa
- ✅ Testes unitários, integração e E2E
- ✅ Middleware de autenticação
- ✅ Proteção contra brute-force (rate limiting)

## ⚙️ Configuração

### Variáveis de Ambiente

#### Back-end (.env)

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
JWT_SECRET_KEY=sua-chave-secreta-super-segura

# Email (Gmail example)
EMAIL=seu-email@gmail.com
PASSWORD=sua-senha-de-app

# Features
MAX_PAGE_LENGTH=10
ITEM_FETCH_RADIUS_IN_METERS=500
```

#### Front-end (.env.local)

```env
# API URL
NEXT_PUBLIC_API_URL=http://localhost:3001
```

### Docker Services

Os seguintes serviços são iniciados automaticamente com `docker-compose up -d`:

- **PostgreSQL + PostGIS**: Banco de dados principal (porta 5432)
- **Redis**: Cache em memória (porta 6379)
- **MinIO**: Storage S3-compatible (porta 9000, console 9001)
- **Adminer**: Interface web para DB (porta 8080)

## 💻 Desenvolvimento

### Back-end

```bash
cd back-end

# Desenvolvimento com hot-reload
npm run dev

# Testes
npm run test              # Unitários
npm run test:integration  # Integração
npm run test:e2e          # End-to-end
npm run test:cov          # Com cobertura
npm run test:load         # Testes de carga

# Linting e formatação
npm run lint
npm run format

# Prisma
npx prisma studio         # Interface visual do DB
npx prisma migrate dev    # Criar migration
npx prisma db seed        # Popular DB
```

### Front-end

```bash
cd front-end

# Desenvolvimento
npm run dev

# Build para produção
npm run build
npm run start

# Linting
npm run lint
```

## 🚢 Deploy

### Back-end

#### Usando Docker

```bash
# Build da imagem
docker build -t treasure-hunt-api .

# Run
docker run -p 3001:3001 --env-file .env treasure-hunt-api
```

#### Plataformas Recomendadas

- **Railway**: Deploy automático com PostgreSQL incluído
- **Render**: Free tier com PostgreSQL
- **Heroku**: Com add-ons Redis e PostgreSQL
- **AWS/GCP**: Para produção escalável

### Front-end

#### Vercel (Recomendado)

```bash
# Instalar CLI
npm i -g vercel

# Deploy
vercel
```

#### Outras Opções

- **Netlify**: Deploy automático via Git
- **AWS Amplify**: Integração com AWS
- **Cloudflare Pages**: CDN global gratuito

### Checklist de Produção

- [ ] Configurar variáveis de ambiente em produção
- [ ] Usar PostgreSQL gerenciado (RDS, Supabase, etc)
- [ ] Configurar Redis gerenciado (Redis Cloud, ElastiCache)
- [ ] Migrar MinIO para S3, Cloudinary ou similar
- [ ] Configurar SMTP real para emails
- [ ] Adicionar domínio customizado
- [ ] Habilitar CORS apenas para domínios confiáveis
- [ ] Revisar secrets do JWT
- [ ] Configurar backup automático do banco
- [ ] Monitoramento e logs (Sentry, LogRocket)

## 📊 Testes

### Back-end

```bash
# Testes por tipo
npm run test:unit         # Entidades, Value Objects
npm run test:integration  # Use Cases, Queries
npm run test:e2e          # Controllers
npm run test:load         # Performance PostGIS

# Todos os testes
npm run test:all

# Com cobertura
npm run test:cov
```

Estrutura de testes:

- `test/unit/` - Testes de unidade (domínio)
- `test/integration/` - Testes de integração (aplicação)
- `test/e2e/` - Testes end-to-end (API)
- `test/flow/` - Fluxos completos
- `test/load/` - Testes de carga

## 🤝 Contribuindo

Contribuições são bem-vindas! Por favor:

1. Fork o projeto
2. Crie uma branch para sua feature (`git checkout -b feature/NovaFeature`)
3. Commit suas mudanças (`git commit -m 'Adiciona NovaFeature'`)
4. Push para a branch (`git push origin feature/NovaFeature`)
5. Abra um Pull Request

### Padrões de Código

- Use TypeScript
- Siga o ESLint configurado
- Mantenha cobertura de testes > 80%
- Documente funções públicas
- Commit messages em português ou inglês claro

## 📄 Licença

Este projeto está sob a licença MIT. Veja o arquivo [LICENSE](LICENSE) para mais detalhes.

## 👨‍💻 Autor

**Seu Nome**

- GitHub: [@seu-usuario](https://github.com/seu-usuario)
- LinkedIn: [Seu Nome](https://linkedin.com/in/seu-perfil)

## 🙏 Agradecimentos

- [NestJS](https://nestjs.com/) - Framework back-end
- [Next.js](https://nextjs.org/) - Framework front-end
- [Prisma](https://www.prisma.io/) - ORM
- [Leaflet](https://leafletjs.com/) - Biblioteca de mapas
- [PostGIS](https://postgis.net/) - Extensão geoespacial

---

⭐ Se este projeto foi útil, considere dar uma estrela!

📫 Dúvidas? Abra uma [issue](https://github.com/seu-usuario/treasure-hunt-ar/issues)!
