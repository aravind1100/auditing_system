import express from 'express';
import {
  bulkUploadLogs,
  getLogs,
  getLogStats,
  getLogById,
  updateLogStatus,
  deleteLog,
  clearAllLogs
} from '../controllers/logController.js';
import {
  validateBulkLogs,
  validateQueryParams,
  validateLogId
} from '../middleware/validateLog.js';
import { bulkUploadLimiter } from '../middleware/rateLimiter.js';

const router = express.Router();

// Bulk Ingestion Endpoint (protected with Rate Limiter & Cooldown)
router.post('/bulk', bulkUploadLimiter, validateBulkLogs, bulkUploadLogs);


// Query Logs (Search, Filter, Sort, Pagination)
router.get('/', validateQueryParams, getLogs);

// Analytics & Stats
router.get('/stats', getLogStats);

// Clear All Logs
router.delete('/clear', clearAllLogs);

// Single Log Operations
router.get('/:id', validateLogId, getLogById);
router.patch('/:id', validateLogId, updateLogStatus);
router.delete('/:id', validateLogId, deleteLog);

export default router;


