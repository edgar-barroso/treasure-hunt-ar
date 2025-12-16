import http from 'k6/http';
import { check, sleep } from 'k6';
import { Rate, Trend } from 'k6/metrics';

// Métricas customizadas
const errorRate = new Rate('errors');
const itemsFoundTrend = new Trend('items_found');

// Configuração do teste de carga
export const options = {
  stages: [
    { duration: '10s', target: 50 }, // Ramp-up: 0 -> 50 usuários em 10s
    { duration: '30s', target: 100 }, // Carga: 50 -> 100 usuários em 30s
    { duration: '30s', target: 100 }, // Sustenta: 100 usuários por 30s
    { duration: '10s', target: 0 }, // Ramp-down: 100 -> 0 em 10s
  ],
  thresholds: {
    http_req_duration: ['p(95)<500'], // 95% das requisições < 500ms
    http_req_failed: ['rate<0.1'], // Menos de 10% de erro
    errors: ['rate<0.1'], // Taxa de erro < 10%
  },
};

export default function () {
  // Gerar coordenadas aleatórias em São Paulo
  const baseLat = -23.5505;
  const baseLng = -46.6333;
  const latVariation = (Math.random() - 0.5) * 0.05;
  const lngVariation = (Math.random() - 0.5) * 0.05;

  const latitude = baseLat + latVariation;
  const longitude = baseLng + lngVariation;
  const radius = 5000;

  // Fazer requisição
  const url = `http://localhost:3001/item/nearby?latitude=${latitude}&longitude=${longitude}&radius=${radius}`;

  const response = http.get(url, {
    tags: { name: 'GetNearbyItems' },
  });

  // Validações
  const checkRes = check(response, {
    'status is 200': (r) => r.status === 200,
    'response has items': (r) => {
      try {
        const body = JSON.parse(r.body);
        return Array.isArray(body.items);
      } catch {
        return false;
      }
    },
    'response time OK': (r) => r.timings.duration < 500,
  });

  // Log erros para debug
  if (response.status !== 200) {
    console.log(
      `❌ Status ${response.status}: ${response.body.substring(0, 200)}`,
    );
  }

  // Contar items encontrados
  if (response.status === 200) {
    try {
      const body = JSON.parse(response.body);
      itemsFoundTrend.add(body.items.length);
    } catch (e) {
      errorRate.add(1);
    }
  } else {
    errorRate.add(1);
  }

  // Pequeno delay para simular usuário real (opcional)
  sleep(0.1);
}
