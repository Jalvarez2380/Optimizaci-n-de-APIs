const { Queue, Worker } = require('bullmq');
const { getRedisClient } = require('../config/redis');

class JobQueueService {
  constructor() {
    this.queues = {};
    this.workers = {};
  }

  /**
   * Crear o obtener una cola
   */
  getQueue(queueName) {
    if (!this.queues[queueName]) {
      const connection = getRedisClient();
      
      this.queues[queueName] = new Queue(queueName, {
        connection: connection ? {
          host: process.env.REDIS_HOST || 'localhost',
          port: process.env.REDIS_PORT || 6379,
        } : undefined,
        defaultJobOptions: {
          attempts: 3,
          backoff: {
            type: 'exponential',
            delay: 2000,
          },
          removeOnComplete: 100,
          removeOnFail: 50,
        },
      });

      console.log(`📋 Cola creada: ${queueName}`);
    }

    return this.queues[queueName];
  }

  /**
   * Agregar trabajo a la cola
   */
  async addJob(queueName, jobName, data, options = {}) {
    try {
      const queue = this.getQueue(queueName);
      const job = await queue.add(jobName, data, options);
      
      console.log(`✅ Job agregado a ${queueName}: ${jobName} (ID: ${job.id})`);
      return job;
    } catch (error) {
      console.error(`❌ Error al agregar job: ${error.message}`);
      throw error;
    }
  }

  /**
   * Crear worker para procesar trabajos
   */
  createWorker(queueName, processor, options = {}) {
    if (this.workers[queueName]) {
      console.log(`⚠️  Worker ya existe para: ${queueName}`);
      return this.workers[queueName];
    }

    const connection = getRedisClient();
    
    const worker = new Worker(queueName, processor, {
      connection: connection ? {
        host: process.env.REDIS_HOST || 'localhost',
        port: process.env.REDIS_PORT || 6379,
      } : undefined,
      concurrency: options.concurrency || parseInt(process.env.QUEUE_CONCURRENCY) || 5,
      ...options,
    });

    // Eventos del worker
    worker.on('completed', (job) => {
      console.log(`✅ Job completado: ${job.name} (ID: ${job.id})`);
    });

    worker.on('failed', (job, err) => {
      console.error(`❌ Job fallido: ${job?.name} (ID: ${job?.id})`, err.message);
    });

    worker.on('progress', (job, progress) => {
      console.log(`⏳ Job en progreso: ${job.name} - ${progress}%`);
    });

    this.workers[queueName] = worker;
    console.log(`👷 Worker creado para: ${queueName}`);

    return worker;
  }

  /**
   * Obtener estado de una cola
   */
  async getQueueStatus(queueName) {
    const queue = this.getQueue(queueName);
    
    const [waiting, active, completed, failed] = await Promise.all([
      queue.getWaitingCount(),
      queue.getActiveCount(),
      queue.getCompletedCount(),
      queue.getFailedCount(),
    ]);

    return {
      queueName,
      waiting,
      active,
      completed,
      failed,
      total: waiting + active + completed + failed,
    };
  }

  /**
   * Limpiar trabajos completados/fallidos
   */
  async cleanQueue(queueName, grace = 3600000) {
    const queue = this.getQueue(queueName);
    
    await queue.clean(grace, 100, 'completed');
    await queue.clean(grace, 50, 'failed');
    
    console.log(`🧹 Cola limpiada: ${queueName}`);
  }

  /**
   * Cerrar todas las colas y workers
   */
  async closeAll() {
    for (const worker of Object.values(this.workers)) {
      await worker.close();
    }
    
    for (const queue of Object.values(this.queues)) {
      await queue.close();
    }
    
    console.log('🔒 Todas las colas y workers cerrados');
  }
}

module.exports = new JobQueueService();
