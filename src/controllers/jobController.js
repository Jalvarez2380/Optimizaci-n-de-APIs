const jobQueueService = require('../services/jobQueueService');

/**
 * D. Encolar generación de reporte
 */
const enqueueReport = async (req, res) => {
  try {
    const { userId, reportType, filters } = req.body;
    
    // Validación básica
    if (!userId || !reportType) {
      return res.status(400).json({
        success: false,
        error: 'userId y reportType son requeridos',
      });
    }
    
    // Agregar job a la cola
    const job = await jobQueueService.addJob(
      'reports',
      'generate-report',
      { userId, reportType, filters: filters || {} },
      { priority: 1 }
    );
    
    res.status(202).json({
      success: true,
      message: 'Reporte encolado para procesamiento',
      jobId: job.id,
      queueName: 'reports',
      estimatedTime: '2-5 minutos',
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
};

/**
 * Encolar envío de email
 */
const enqueueEmail = async (req, res) => {
  try {
    const { to, subject, body, attachments } = req.body;
    
    if (!to || !subject || !body) {
      return res.status(400).json({
        success: false,
        error: 'to, subject y body son requeridos',
      });
    }
    
    const job = await jobQueueService.addJob(
      'emails',
      'send-email',
      { to, subject, body, attachments: attachments || [] },
      { priority: 2 }
    );
    
    res.status(202).json({
      success: true,
      message: 'Email encolado para envío',
      jobId: job.id,
      queueName: 'emails',
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
};

/**
 * Encolar procesamiento de imagen
 */
const enqueueImageProcessing = async (req, res) => {
  try {
    const { imageUrl, operations } = req.body;
    
    if (!imageUrl || !operations || !Array.isArray(operations)) {
      return res.status(400).json({
        success: false,
        error: 'imageUrl y operations (array) son requeridos',
      });
    }
    
    const job = await jobQueueService.addJob(
      'images',
      'process-image',
      { imageUrl, operations },
      { priority: 3 }
    );
    
    res.status(202).json({
      success: true,
      message: 'Imagen encolada para procesamiento',
      jobId: job.id,
      queueName: 'images',
      operations: operations.length,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
};

/**
 * Encolar exportación de datos
 */
const enqueueDataExport = async (req, res) => {
  try {
    const { collection, filters, format } = req.body;
    
    if (!collection || !format) {
      return res.status(400).json({
        success: false,
        error: 'collection y format son requeridos',
      });
    }
    
    const job = await jobQueueService.addJob(
      'exports',
      'export-data',
      { collection, filters: filters || {}, format },
      { priority: 2 }
    );
    
    res.status(202).json({
      success: true,
      message: 'Exportación encolada',
      jobId: job.id,
      queueName: 'exports',
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
};

/**
 * Obtener estado de un job
 */
const getJobStatus = async (req, res) => {
  try {
    const { queueName, jobId } = req.params;
    
    const queue = jobQueueService.getQueue(queueName);
    const job = await queue.getJob(jobId);
    
    if (!job) {
      return res.status(404).json({
        success: false,
        error: 'Job no encontrado',
      });
    }
    
    const state = await job.getState();
    const progress = job.progress;
    
    res.json({
      success: true,
      data: {
        id: job.id,
        name: job.name,
        queueName,
        state,
        progress,
        data: job.data,
        returnvalue: job.returnvalue,
        timestamp: job.timestamp,
        processedOn: job.processedOn,
        finishedOn: job.finishedOn,
        failedReason: job.failedReason,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
};

/**
 * Obtener estado de todas las colas
 */
const getAllQueuesStatus = async (req, res) => {
  try {
    const queues = ['reports', 'emails', 'images', 'exports'];
    
    const statuses = await Promise.all(
      queues.map(queueName => jobQueueService.getQueueStatus(queueName))
    );
    
    res.json({
      success: true,
      data: statuses,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
};

module.exports = {
  enqueueReport,
  enqueueEmail,
  enqueueImageProcessing,
  enqueueDataExport,
  getJobStatus,
  getAllQueuesStatus,
};
