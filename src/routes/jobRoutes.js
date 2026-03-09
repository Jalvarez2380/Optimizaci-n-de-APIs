const express = require('express');
const router = express.Router();
const {
  enqueueReport,
  enqueueEmail,
  enqueueImageProcessing,
  enqueueDataExport,
  getJobStatus,
  getAllQueuesStatus,
} = require('../controllers/jobController');

/**
 * D. Endpoints de Job Queue
 */

// POST /api/jobs/reports - Encolar generación de reporte
router.post('/reports', enqueueReport);

// POST /api/jobs/emails - Encolar envío de email
router.post('/emails', enqueueEmail);

// POST /api/jobs/images - Encolar procesamiento de imagen
router.post('/images', enqueueImageProcessing);

// POST /api/jobs/exports - Encolar exportación de datos
router.post('/exports', enqueueDataExport);

// GET /api/jobs/:queueName/:jobId - Estado de un job
router.get('/:queueName/:jobId', getJobStatus);

// GET /api/jobs/status/all - Estado de todas las colas
router.get('/status/all', getAllQueuesStatus);

module.exports = router;
