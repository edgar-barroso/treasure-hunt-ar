import http from 'k6/http';
import { check, sleep } from 'k6';
import { Rate, Trend, Counter } from 'k6/metrics';

// Métricas customizadas
const errorRate = new Rate('errors');
const itemsFoundTrend = new Trend('items_found');
const successfulRequests = new Counter('successful_requests');
const failedRequests = new Counter('failed_requests');

// STRESS TEST - Aumenta gradualmente até encontrar o ponto de quebra
export const options = {
  stages: [
    { duration: '10s', target: 50 }, // Warm-up: 0 -> 50 VUs
    { duration: '10s', target: 100 }, // 50 -> 100 VUs
    { duration: '10s', target: 200 }, // 100 -> 200 VUs
    { duration: '10s', target: 300 }, // 200 -> 300 VUs
    { duration: '10s', target: 400 }, // 300 -> 400 VUs
    { duration: '10s', target: 500 }, // 300 -> 400 VUs
    { duration: '10s', target: 600 }, // 400 -> 500 VUs (limite extremo)
    { duration: '10s', target: 700 }, // Ramp-down
    { duration: '10s', target: 800 }, // Ramp-down
    { duration: '10s', target: 900 }, // Ramp-down
    { duration: '10s', target: 1000 }, // Ramp-down
  ],
  thresholds: {
    http_req_duration: ['p(95)<1000'], // Relaxado para stress test
    http_req_failed: ['rate<0.5'], // Permite até 50% de falha
    errors: ['rate<0.5'],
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
    timeout: '10s', // Timeout maior para stress test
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
    'response time OK': (r) => r.timings.duration < 1000,
  });

  // Log erros críticos
  if (response.status >= 500) {
    console.log(
      `🔴 Server Error ${response.status}: ${response.body.substring(0, 100)}`,
    );
  } else if (response.status === 429) {
    console.log(`⚠️  Rate Limited at ${__VU} VUs`);
  } else if (response.status !== 200) {
    console.log(`⚠️  Status ${response.status} at ${__VU} VUs`);
  }

  // Contar sucessos e falhas
  if (response.status === 200) {
    successfulRequests.add(1);
    try {
      const body = JSON.parse(response.body);
      itemsFoundTrend.add(body.items.length);
    } catch (e) {
      errorRate.add(1);
    }
  } else {
    failedRequests.add(1);
    errorRate.add(1);
  }

  // Pequeno delay
  sleep(0.1);
}

export function handleSummary(data) {
  // Encontrar o ponto de quebra
  const failureRate = data.metrics.http_req_failed.values.rate;
  const maxVUs = data.metrics.vus_max.values.max;

  console.log('\n🎯 ANÁLISE DE STRESS TEST');
  console.log('═══════════════════════════════════════');
  console.log(`📊 VUs Máximo Testado: ${maxVUs}`);
  console.log(`❌ Taxa de Falha Final: ${(failureRate * 100).toFixed(2)}%`);
  console.log(
    `⚡ P95 Latência: ${data.metrics.http_req_duration.values['p(95)'].toFixed(2)}ms`,
  );
  console.log(
    `🚀 Throughput Médio: ${data.metrics.http_reqs.values.rate.toFixed(2)} req/s`,
  );

  return {
    stdout: JSON.stringify(data, null, 2),
  };
}
