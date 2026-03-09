/**
 * E. TEST DE LAZY-LOADING
 * 
 * Este test demuestra cómo lazy-loading reduce el payload
 * y mejora el rendimiento cuando no se necesitan todas las relaciones
 */

const axios = require('axios');

const API_URL = 'http://localhost:3000/api';

async function testLazyLoading() {
  console.log('\n' + '='.repeat(70));
  console.log('🧪 TEST E: LAZY-LOADING DE RECURSOS Y RELACIONES');
  console.log('='.repeat(70));

  try {
    // Test 1: SIN lazy-loading (carga todo)
    console.log('\n🔵 Test 1: Obteniendo pedidos SIN lazy-loading (carga items)...');
    const startFull = Date.now();
    
    const responseFull = await axios.get(`${API_URL}/orders?limit=20&includeItems=true`);
    
    const timeFull = Date.now() - startFull;
    const dataFull = responseFull.data;
    const sizeFull = JSON.stringify(dataFull).length;
    
    console.log(`✅ Completado en ${timeFull}ms`);
    console.log(`   Pedidos: ${dataFull.count}`);
    console.log(`   Tamaño del payload: ${(sizeFull / 1024).toFixed(2)} KB`);
    console.log(`   Items incluidos: SÍ`);

    // Esperar un momento
    await new Promise(resolve => setTimeout(resolve, 500));

    // Test 2: CON lazy-loading (no carga items)
    console.log('\n🟢 Test 2: Obteniendo pedidos CON lazy-loading (sin items)...');
    const startLazy = Date.now();
    
    const responseLazy = await axios.get(`${API_URL}/orders/lazy?limit=20`);
    
    const timeLazy = Date.now() - startLazy;
    const dataLazy = responseLazy.data;
    const sizeLazy = JSON.stringify(dataLazy).length;
    
    console.log(`✅ Completado en ${timeLazy}ms`);
    console.log(`   Pedidos: ${dataLazy.count}`);
    console.log(`   Tamaño del payload: ${(sizeLazy / 1024).toFixed(2)} KB`);
    console.log(`   Items incluidos: NO`);
    console.log(`   Nota: ${dataLazy.lazyLoading}`);

    // Comparación
    console.log('\n' + '='.repeat(70));
    console.log('📊 COMPARACIÓN DE RENDIMIENTO:');
    console.log('='.repeat(70));
    
    const timeDiff = timeFull - timeLazy;
    const timeImprovement = ((timeDiff / timeFull) * 100).toFixed(1);
    
    console.log(`\n⏱️  TIEMPOS DE RESPUESTA:`);
    console.log(`   Sin lazy-loading:  ${timeFull}ms`);
    console.log(`   Con lazy-loading:  ${timeLazy}ms`);
    console.log(`   Diferencia:        ${timeDiff}ms (${timeImprovement}% más rápido)`);
    
    const sizeDiff = sizeFull - sizeLazy;
    const sizeReduction = ((sizeDiff / sizeFull) * 100).toFixed(1);
    
    console.log(`\n📦 TAMAÑO DEL PAYLOAD:`);
    console.log(`   Sin lazy-loading:  ${(sizeFull / 1024).toFixed(2)} KB`);
    console.log(`   Con lazy-loading:  ${(sizeLazy / 1024).toFixed(2)} KB`);
    console.log(`   Reducción:         ${(sizeDiff / 1024).toFixed(2)} KB (${sizeReduction}%)`);

    // Test 3: Carga condicional
    console.log('\n' + '='.repeat(70));
    console.log('🔷 Test 3: Lazy-loading condicional (incluir items cuando se necesiten)...');
    
    const startConditional = Date.now();
    const responseConditional = await axios.get(`${API_URL}/orders/lazy?limit=20&includeItems=true`);
    const timeConditional = Date.now() - startConditional;
    const dataConditional = responseConditional.data;
    
    console.log(`✅ Completado en ${timeConditional}ms`);
    console.log(`   Pedidos: ${dataConditional.count}`);
    console.log(`   Items incluidos: SÍ (cargados bajo demanda)`);
    console.log(`   Nota: ${dataConditional.lazyLoading}`);

    // Explicación
    console.log('\n' + '='.repeat(70));
    console.log('💡 CASOS DE USO DE LAZY-LOADING:');
    console.log('='.repeat(70));
    console.log('\n✅ USAR lazy-loading cuando:');
    console.log('   • Listados rápidos (solo mostrar títulos/resúmenes)');
    console.log('   • APIs móviles (reducir consumo de datos)');
    console.log('   • Paginación (cargar detalles solo al hacer clic)');
    console.log('   • Dashboards (mostrar solo datos esenciales)');
    
    console.log('\n❌ NO usar lazy-loading cuando:');
    console.log('   • Siempre se necesitan todos los datos');
    console.log('   • La relación es pequeña y crítica');
    console.log('   • Se hace batch processing de todos los items');
    
    console.log('\n🎯 ESTRATEGIA RECOMENDADA:');
    console.log('   • Por defecto: NO cargar relaciones (lazy)');
    console.log('   • Parámetro ?include=items: Cargar bajo demanda');
    console.log('   • Endpoint separado: /orders/:id/items para detalles');
    
    console.log('\n' + '='.repeat(70));
    console.log('✅ TEST COMPLETADO');
    console.log('='.repeat(70) + '\n');

  } catch (error) {
    console.error('\n❌ Error en el test:', error.message);
    console.log('\n⚠️  Asegúrate de que el servidor esté corriendo:');
    console.log('   npm start\n');
  }
}

// Ejecutar test
testLazyLoading();
