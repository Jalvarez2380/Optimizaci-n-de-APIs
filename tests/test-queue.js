/**
 * D. TEST DE JOB QUEUE
 * 
 * Este test demuestra cómo encolar trabajos pesados
 * para procesarlos de forma asíncrona
 */

const axios = require('axios');

const API_URL = 'http://localhost:3000/api';

async function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

async function testJobQueue() {
  console.log('\n' + '='.repeat(70));
  console.log('🧪 TEST D: COLA DE TRABAJOS (JOB QUEUE)');
  console.log('='.repeat(70));

  try {
    const jobIds = [];

    // Encolar varios trabajos
    console.log('\n📋 Encolando trabajos...\n');

    // 1. Reporte
    console.log('1️⃣  Encolando generación de reporte...');
    const reportJob = await axios.post(`${API_URL}/jobs/reports`, {
      userId: '507f1f77bcf86cd799439011',
      reportType: 'sales-summary',
      filters: { month: '2024-03' }
    });
    console.log(`   ✅ Job encolado: ${reportJob.data.jobId}`);
    jobIds.push({ queueName: 'reports', jobId: reportJob.data.jobId });

    // 2. Email
    console.log('\n2️⃣  Encolando envío de email...');
    const emailJob = await axios.post(`${API_URL}/jobs/emails`, {
      to: 'cliente@example.com',
      subject: 'Confirmación de pedido',
      body: 'Tu pedido ha sido procesado correctamente.'
    });
    console.log(`   ✅ Job encolado: ${emailJob.data.jobId}`);
    jobIds.push({ queueName: 'emails', jobId: emailJob.data.jobId });

    // 3. Procesamiento de imagen
    console.log('\n3️⃣  Encolando procesamiento de imagen...');
    const imageJob = await axios.post(`${API_URL}/jobs/images`, {
      imageUrl: 'https://example.com/image.jpg',
      operations: ['resize:800x600', 'compress:80', 'watermark']
    });
    console.log(`   ✅ Job encolado: ${imageJob.data.jobId}`);
    jobIds.push({ queueName: 'images', jobId: imageJob.data.jobId });

    // 4. Exportación
    console.log('\n4️⃣  Encolando exportación de datos...');
    const exportJob = await axios.post(`${API_URL}/jobs/exports`, {
      collection: 'orders',
      filters: { status: 'completed' },
      format: 'csv'
    });
    console.log(`   ✅ Job encolado: ${exportJob.data.jobId}`);
    jobIds.push({ queueName: 'exports', jobId: exportJob.data.jobId });

    // Verificar estado de las colas
    console.log('\n' + '='.repeat(70));
    console.log('📊 ESTADO DE LAS COLAS:');
    console.log('='.repeat(70) + '\n');

    const queuesStatus = await axios.get(`${API_URL}/jobs/status/all`);
    
    queuesStatus.data.data.forEach(queue => {
      console.log(`📋 ${queue.queueName.toUpperCase()}:`);
      console.log(`   Esperando:   ${queue.waiting}`);
      console.log(`   Procesando:  ${queue.active}`);
      console.log(`   Completados: ${queue.completed}`);
      console.log(`   Fallidos:    ${queue.failed}`);
      console.log('');
    });

    // Monitorear progreso de los jobs
    console.log('='.repeat(70));
    console.log('⏳ MONITOREANDO PROGRESO DE JOBS...');
    console.log('='.repeat(70) + '\n');

    let allCompleted = false;
    let attempts = 0;
    const maxAttempts = 20;

    while (!allCompleted && attempts < maxAttempts) {
      attempts++;
      allCompleted = true;

      for (const job of jobIds) {
        try {
          const status = await axios.get(`${API_URL}/jobs/${job.queueName}/${job.jobId}`);
          const jobData = status.data.data;

          const stateIcon = {
            'waiting': '⏸️ ',
            'active': '⚙️ ',
            'completed': '✅',
            'failed': '❌'
          }[jobData.state] || '❓';

          console.log(`${stateIcon} [${job.queueName}] ${jobData.name} - ${jobData.state} (${jobData.progress || 0}%)`);

          if (jobData.state !== 'completed' && jobData.state !== 'failed') {
            allCompleted = false;
          }
        } catch (error) {
          console.log(`⚠️  Error al consultar job ${job.jobId}`);
        }
      }

      if (!allCompleted) {
        console.log('');
        await sleep(2000);
      }
    }

    console.log('\n' + '='.repeat(70));
    console.log('📊 RESULTADOS FINALES:');
    console.log('='.repeat(70) + '\n');

    for (const job of jobIds) {
      try {
        const status = await axios.get(`${API_URL}/jobs/${job.queueName}/${job.jobId}`);
        const jobData = status.data.data;

        console.log(`\n📌 Job: ${jobData.name}`);
        console.log(`   Estado: ${jobData.state}`);
        console.log(`   Cola: ${job.queueName}`);
        
        if (jobData.returnvalue) {
          console.log(`   Resultado:`, JSON.stringify(jobData.returnvalue, null, 2));
        }
      } catch (error) {
        console.log(`   ⚠️  No se pudo obtener resultado`);
      }
    }

    console.log('\n' + '='.repeat(70));
    console.log('✅ TEST COMPLETADO');
    console.log('\n💡 VENTAJAS DE JOB QUEUE:');
    console.log('   ✓ Procesamiento asíncrono (no bloquea el request)');
    console.log('   ✓ Control de concurrencia');
    console.log('   ✓ Reintentos automáticos en caso de fallo');
    console.log('   ✓ Monitoreo de progreso');
    console.log('   ✓ Priorización de tareas');
    console.log('='.repeat(70) + '\n');

  } catch (error) {
    console.error('\n❌ Error en el test:', error.message);
    if (error.response) {
      console.log('Respuesta del servidor:', error.response.data);
    }
    console.log('\n⚠️  Asegúrate de que el servidor esté corriendo:');
    console.log('   npm start\n');
  }
}

// Ejecutar test
testJobQueue();
