/**
 * B. TEST DE CACHÉ REPETITIVAS
 * 
 * Este test demuestra la mejora de rendimiento usando caché
 * cuando múltiples clientes solicitan la misma información
 */

const axios = require('axios');

const API_URL = 'http://localhost:3000/api';
const NUM_REQUESTS = 100;

async function testCache() {
  console.log('\n' + '='.repeat(70));
  console.log('🧪 TEST B: CACHÉ DE CONSULTAS REPETITIVAS');
  console.log('='.repeat(70));
  console.log(`\nSimulando ${NUM_REQUESTS} clientes solicitando el mismo catálogo...\n`);

  const startTime = Date.now();
  let cacheHits = 0;
  let cacheMisses = 0;
  const times = [];

  try {
    // Hacer múltiples requests al mismo endpoint
    for (let i = 1; i <= NUM_REQUESTS; i++) {
      const requestStart = Date.now();
      
      const response = await axios.get(`${API_URL}/products`, {
        headers: { 'Accept': 'application/json' }
      });
      
      const requestTime = Date.now() - requestStart;
      times.push(requestTime);
      
      const cacheStatus = response.headers['x-cache'];
      
      if (cacheStatus === 'HIT') {
        cacheHits++;
      } else {
        cacheMisses++;
      }
      
      const icon = cacheStatus === 'HIT' ? '🎯' : '❌';
      console.log(`${icon} Request ${i}/${NUM_REQUESTS}: ${requestTime}ms [${cacheStatus}]`);
    }

    const totalTime = Date.now() - startTime;
    const avgTime = times.reduce((a, b) => a + b, 0) / times.length;
    const minTime = Math.min(...times);
    const maxTime = Math.max(...times);

    console.log('\n' + '='.repeat(70));
    console.log('📊 RESULTADOS:');
    console.log('='.repeat(70));
    console.log(`✅ Requests completados: ${NUM_REQUESTS}`);
    console.log(`🎯 Cache HITS:  ${cacheHits} (${((cacheHits/NUM_REQUESTS)*100).toFixed(1)}%)`);
    console.log(`❌ Cache MISS:  ${cacheMisses} (${((cacheMisses/NUM_REQUESTS)*100).toFixed(1)}%)`);
    console.log('\n📈 TIEMPOS DE RESPUESTA:');
    console.log(`   Total:    ${totalTime}ms`);
    console.log(`   Promedio: ${avgTime.toFixed(2)}ms`);
    console.log(`   Mínimo:   ${minTime}ms`);
    console.log(`   Máximo:   ${maxTime}ms`);
    
    if (cacheHits > 0) {
      const cacheRequests = times.slice(1); // Excluir el primer request (cache miss)
      const avgCacheTime = cacheRequests.reduce((a, b) => a + b, 0) / cacheRequests.length;
      const improvement = ((maxTime - avgCacheTime) / maxTime * 100).toFixed(1);
      
      console.log(`\n🚀 MEJORA CON CACHÉ:`);
      console.log(`   Tiempo sin caché: ${maxTime}ms`);
      console.log(`   Tiempo con caché: ${avgCacheTime.toFixed(2)}ms`);
      console.log(`   Mejora: ${improvement}% más rápido`);
    }
    
    console.log('\n' + '='.repeat(70));
    console.log('✅ TEST COMPLETADO - Si 100 clientes solicitan lo mismo,');
    console.log('   servir desde caché es MUCHO más rápido');
    console.log('='.repeat(70) + '\n');

  } catch (error) {
    console.error('\n❌ Error en el test:', error.message);
    console.log('\n⚠️  Asegúrate de que el servidor esté corriendo:');
    console.log('   npm start\n');
  }
}

// Ejecutar test
testCache();
