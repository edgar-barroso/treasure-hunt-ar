# 🎮 Treasure Hunt AR - Front-end

Interface web para caça ao tesouro digital com mapa interativo, construída com Next.js 16 e React 19.

## 📋 Índice

- [Visão Geral](#-visão-geral)
- [Tecnologias](#-tecnologias)
- [Quick Start](#-quick-start)
- [Estrutura do Projeto](#-estrutura-do-projeto)
- [Features](#-features)
- [Componentes](#-componentes)
- [Rotas](#-rotas)
- [Configuração](#-configuração)
- [Deploy](#-deploy)

## 🎯 Visão Geral

Aplicação web responsive para usuários caçarem tesouros virtuais em um mapa interativo baseado em geolocalização. Inclui área administrativa para gestão de itens e usuários.

### Screenshots

- **Mapa de Caça**: Visualize itens próximos em um raio customizável
- **Admin Dashboard**: Gerencie itens e usuários
- **Perfil**: Veja seus tesouros coletados

## 🛠️ Tecnologias

- **[Next.js 16](https://nextjs.org/)** - Framework React com App Router
- **[React 19](https://react.dev/)** - Biblioteca UI
- **[TypeScript 5](https://www.typescriptlang.org/)** - Type safety
- **[Tailwind CSS 4](https://tailwindcss.com/)** - Estilização utility-first
- **[Leaflet](https://leafletjs.com/)** - Mapas interativos
- **[React Leaflet](https://react-leaflet.js.org/)** - Leaflet para React
- **[Three.js](https://threejs.org/)** - 3D graphics (futuro AR)
- **[React Three Fiber](https://docs.pmnd.rs/react-three-fiber/)** - Three.js para React

## 🚀 Quick Start

### Pré-requisitos

- Node.js 20+
- npm ou yarn
- Back-end rodando (veja `/back-end/README.md`)

### Instalação

```bash
# Instalar dependências
npm install

# Criar arquivo de ambiente (opcional)
echo "NEXT_PUBLIC_API_URL=http://localhost:3001" > .env.local

# Iniciar servidor de desenvolvimento
npm run dev
```

Abra [http://localhost:3000](http://localhost:3000) no navegador.

### Build para Produção

```bash
# Build otimizado
npm run build

# Rodar em produção
npm run start
```

## 📁 Estrutura do Projeto

```
front-end/
├── app/                      # App Router (Next.js)
│   ├── layout.tsx            # Layout raiz
│   ├── page.tsx              # Página inicial
│   ├── globals.css           # Estilos globais
│   │
│   ├── login/                # Autenticação
│   │   └── page.tsx
│   ├── register/
│   │   └── page.tsx
│   │
│   ├── items/                # Mapa de caça
│   │   ├── page.tsx          # Lista/mapa de itens
│   │   └── [id]/             # Detalhes do item
│   │       └── page.tsx
│   │
│   ├── profile/              # Perfil do usuário
│   │   └── page.tsx
│   │
│   ├── admin/                # Área administrativa
│   │   ├── login/
│   │   ├── dashboard/
│   │   ├── items/            # CRUD de itens
│   │   └── users/            # Gestão de usuários
│   │
│   └── test-map/             # Página de teste do mapa
│       └── page.tsx
│
├── components/               # Componentes reutilizáveis
│   ├── MapView.tsx           # Mapa principal (read-only)
│   ├── LocationPicker.tsx    # Seletor de localização
│   └── TestMapView.tsx       # Mapa de teste com controles
│
├── lib/                      # Utilitários
│   └── api.ts                # Cliente HTTP para API
│
├── middleware.ts             # Middleware de autenticação
└── next.config.ts            # Configuração Next.js
```

## ✨ Features

### Autenticação

- ✅ Login com JWT
- ✅ Registro com upload de foto
- ✅ Proteção de rotas privadas
- ✅ Middleware de autenticação
- ✅ Logout automático em caso de token inválido

### Mapa Interativo

- ✅ Visualização de itens próximos
- ✅ Busca por raio customizável (100m - 5km)
- ✅ Marcadores coloridos por status
- ✅ Círculo de raio de busca
- ✅ Geolocalização do usuário
- ✅ Zoom e pan no mapa
- ✅ Popups informativos

### Gestão de Itens

- ✅ Listar itens próximos
- ✅ Ver detalhes do item
- ✅ Coletar itens (se próximo o suficiente)
- ✅ Filtrar por distância

### Área Administrativa

- ✅ Dashboard com estatísticas
- ✅ CRUD completo de itens
- ✅ Seleção de localização no mapa
- ✅ Listagem de usuários
- ✅ Controle de acesso (role ADMIN)

### UI/UX

- ✅ Design responsivo (mobile-first)
- ✅ Tailwind CSS para estilização
- ✅ Feedback visual de ações
- ✅ Loading states
- ✅ Tratamento de erros
- ✅ Toast notifications

## 🧩 Componentes

### MapView

Componente principal de visualização do mapa com itens.

```tsx
import MapView from "@/components/MapView";

<MapView
  userLocation={{ latitude: -23.5505, longitude: -46.6333 }}
  items={items}
  user={currentUser}
/>;
```

**Props:**

- `userLocation`: Coordenadas do usuário
- `items`: Array de itens a exibir
- `user`: Usuário atual (para verificar itens coletados)

### LocationPicker

Componente para selecionar localização no mapa (usado no admin).

```tsx
import LocationPicker from "@/components/LocationPicker";

<LocationPicker
  latitude={-23.5505}
  longitude={-46.6333}
  onLocationChange={(lat, lng) => console.log(lat, lng)}
/>;
```

**Props:**

- `latitude`: Latitude inicial
- `longitude`: Longitude inicial
- `onLocationChange`: Callback quando localização muda

### TestMapView

Versão de teste do mapa com controles adicionais.

```tsx
import TestMapView from "@/components/TestMapView";

<TestMapView
  userLocation={location}
  items={items}
  user={user}
  onLocationChange={(lat, lng) =>
    setLocation({ latitude: lat, longitude: lng })
  }
/>;
```

## 🗺️ Rotas

### Públicas

- `/` - Página inicial
- `/login` - Login
- `/register` - Registro

### Autenticadas (requer token)

- `/items` - Mapa de caça ao tesouro
- `/items/[id]` - Detalhes de um item
- `/profile` - Perfil do usuário

### Admin (requer role ADMIN)

- `/admin/login` - Login admin
- `/admin/dashboard` - Dashboard
- `/admin/items` - Gestão de itens
- `/admin/users` - Gestão de usuários

### Desenvolvimento

- `/test-map` - Página de teste do mapa

## ⚙️ Configuração

### Variáveis de Ambiente

Crie um arquivo `.env.local` na raiz do projeto:

```env
# URL da API (default: http://localhost:3001)
NEXT_PUBLIC_API_URL=http://localhost:3001
```

### Next.js Config

Configurações importantes em `next.config.ts`:

```typescript
{
  images: {
    // Permite imagens do MinIO em desenvolvimento
    remotePatterns: [
      {
        protocol: 'http',
        hostname: 'localhost',
        port: '9000',
      }
    ],
    unoptimized: isDevelopment, // Desabilita otimização em dev
  }
}
```

### Middleware

O middleware em `middleware.ts` protege rotas admin:

```typescript
export const config = {
  matcher: ["/admin/:path*"],
};
```

## 🎨 Estilização

### Tailwind CSS

O projeto usa Tailwind CSS 4 com PostCSS. Estilos globais em `app/globals.css`.

**Classes principais:**

- Layout: `flex`, `grid`, `container`
- Spacing: `p-4`, `m-4`, `gap-4`
- Colors: `bg-blue-500`, `text-white`
- Responsive: `md:`, `lg:`, `xl:`

### CSS Modules

Para estilos específicos de componentes, use CSS Modules:

```tsx
import styles from "./Component.module.css";

<div className={styles.myClass}>...</div>;
```

## 🚢 Deploy

### Vercel (Recomendado)

```bash
# Instalar CLI
npm i -g vercel

# Deploy
vercel

# Deploy para produção
vercel --prod
```

**Configurar variáveis de ambiente:**

1. Vá em Settings → Environment Variables
2. Adicione `NEXT_PUBLIC_API_URL` com a URL da sua API em produção

### Outras Plataformas

#### Netlify

```bash
# Build command
npm run build

# Publish directory
.next
```

#### Docker

```dockerfile
FROM node:20-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM node:20-alpine AS runner
WORKDIR /app
COPY --from=builder /app/.next ./.next
COPY --from=builder /app/public ./public
COPY --from=builder /app/package*.json ./
RUN npm ci --only=production
EXPOSE 3000
CMD ["npm", "start"]
```

### Checklist de Produção

- [ ] Configurar `NEXT_PUBLIC_API_URL` para produção
- [ ] Atualizar `remotePatterns` para domínio de produção
- [ ] Habilitar otimização de imagens
- [ ] Configurar domínio customizado
- [ ] Habilitar analytics (Google Analytics, Vercel Analytics)
- [ ] Configurar CORS na API
- [ ] Testar em diferentes dispositivos
- [ ] Otimizar bundle size
- [ ] Configurar cache headers
- [ ] Adicionar sitemap e robots.txt

## 📱 Progressive Web App (Futuro)

Para transformar em PWA, adicione:

```bash
npm install next-pwa
```

E configure em `next.config.ts`.

## 🧪 Testes (Futuro)

Sugestões para implementação:

```bash
# Instalar dependências de teste
npm install -D @testing-library/react @testing-library/jest-dom vitest

# Rodar testes
npm test
```

## 📚 Recursos

- [Next.js Documentation](https://nextjs.org/docs)
- [React Leaflet Docs](https://react-leaflet.js.org/)
- [Tailwind CSS Docs](https://tailwindcss.com/docs)
- [TypeScript Handbook](https://www.typescriptlang.org/docs/)

## 🐛 Troubleshooting

### Leaflet não carrega

Certifique-se de importar dinamicamente para desabilitar SSR:

```tsx
const MapView = dynamic(() => import("@/components/MapView"), { ssr: false });
```

### Erro de autenticação

Verifique se o token está sendo salvo no localStorage e se a API está rodando.

### Imagens não aparecem

Em desenvolvimento, certifique-se que o MinIO está rodando e configurado em `next.config.ts`.

---

📫 Dúvidas? Veja o [README principal](../README.md) ou abra uma issue!
