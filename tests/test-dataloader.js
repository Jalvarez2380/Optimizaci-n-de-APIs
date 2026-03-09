/**
 * C. TEST DE DATALOADER (Prevención N+1)
 * 
 * Este test compara el rendimiento entre usar DataLoader
 * y hacer consultas individuales (problema N+1)
 */

const axios = require('axios');

const API_URL = 'http://localhost:3000/api';

async function testDataLoader() {
  console.log('\n' + '='.repeat(70));
  console.log('🧪 TEST C: PREVENCIÓN DEL PROBLEMA N+1 CON DATALOADER');
  console.log('='.repeat(70));

  try {
    // Test 1: CON DataLoader (optimizado)
    console.log('\n🔵 Test 1: Obteniendo pedidos CON DataLoader...');
    const startWithDL = Date.now();
    
    const responseWithDL = await axios.get(`${API_URL}/orders?limit=20&includeItems=true`);
    
    const timeWithDL = Date.now() - startWithDL;
    const ordersWithDL = responseWithDL.data.data;
    
    console.log(`✅ Completado en ${timeWithDL}ms`);
    console.log(`   Pedidos cargados: ${ordersWithDL.length}`);
    console.log(`   Usuarios cargados: ${ordersWithDL.filter(o => o.user).length}`);
    console.log(`   Items totales: ${ordersWithDL.reduce((sum, o) => sum + (o.items?.length || 0), 0)}`);

    // Esperar un momento
    await new Promise(resolve => setTimeout(resolve, 1000));

    // Test 2: SIN DataLoader (problema N+1)
    console.log('\n🔴 Test 2: Obteniendo pedidos SIN DataLoader (N+1)...');
    const startWithoutDL = Date.now();
    
    const responseWithoutDL = await axios.get(`${API_URL}/orders/no-dataloader?limit=20`);
    
    const timeWithoutDL = Date.now() - startWithoutDL;
    const ordersWithoutDL = responseWithoutDL.data.data;
    
    console.log(`✅ Completado en ${timeWithoutDL}ms`);
    console.log(`   Pedidos cargados: ${ordersWithoutDL.length}`);

    // Comparación
    console.log('\n' + '='.repeat(70));
    console.log('📊 COMPARACIÓN DE RENDIMIENTO:');
    console.log('='.repeat(70));
    console.log(`🔵 CON DataLoader:     ${timeWithDL}ms`);
    console.log(`🔴 SIN DataLoader:     ${timeWithoutDL}ms`);
    
    const difference = timeWithoutDL - timeWithDL;
    const improvement = ((difference / timeWithoutDL) * 100).toFixed(1);
    
    console.log(`\n🚀 RESULTADO:`);
    console.log(`   Diferencia:  ${difference}ms`);
    console.log(`   Mejora:      ${improvement}% más rápido con DataLoader`);
    
    console.log('\n💡 EXPLICACIÓN:');
    console.log('   - SIN DataLoader: Hace N+1 consultas (1 por cada pedido)');
    console.log('   - CON DataLoader: Agrupa todas las consultas en 1-2 queries');
    console.log('   - Resultado: Reducción significativa de consultas a la BD');
    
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
testDataLoader();
