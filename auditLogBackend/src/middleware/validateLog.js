import mongoose from 'mongoose';

const VALID_SEVERITIES = ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'];
const VALID_STATUSES = ['Resolved', 'Unresolved', 'Pending', 'Investigating'];

/**
 * @desc Middleware to validate bulk upload JSON payload
 */
export const validateBulkLogs = (req, res, next) => {
  const logs = req.body;

  // 1. Check array structure
  if (!Array.isArray(logs)) {
    return res.status(400).json({
      success: false,
      message: 'Validation Error: Payload must be a JSON array of log records.'
    });
  }

  if (logs.length === 0) {
    return res.status(400).json({
      success: false,
      message: 'Validation Error: Log array cannot be empty.'
    });
  }

  if (logs.length > 10000) {
    return res.status(400).json({
      success: false,
      message: `Validation Error: Maximum allowed bulk upload limit is 10,000 records. Received ${logs.length}.`
    });
  }

  // 2. Sample/batch field validation (check first record and sample of records)
  const sampleRecords = logs.slice(0, 50); // Validate first 50 records for speed
  for (let i = 0; i < sampleRecords.length; i++) {
    const record = sampleRecords[i];
    
    if (!record || typeof record !== 'object') {
      return res.status(400).json({
        success: false,
        message: `Validation Error at index ${i}: Invalid log record object.`
      });
    }

    // Required fields check
    if (!record.actor || typeof record.actor !== 'string') {
      return res.status(400).json({
        success: false,
        message: `Validation Error at index ${i}: Missing or invalid 'actor' field.`
      });
    }

    if (!record.action || typeof record.action !== 'string') {
      return res.status(400).json({
        success: false,
        message: `Validation Error at index ${i}: Missing or invalid 'action' field.`
      });
    }

    if (!record.severity || !VALID_SEVERITIES.includes(record.severity)) {
      return res.status(400).json({
        success: false,
        message: `Validation Error at index ${i}: Invalid 'severity' value '${record.severity}'. Allowed values: ${VALID_SEVERITIES.join(', ')}.`
      });
    }

    if (!record.status || !VALID_STATUSES.includes(record.status)) {
      return res.status(400).json({
        success: false,
        message: `Validation Error at index ${i}: Invalid 'status' value '${record.status}'. Allowed values: ${VALID_STATUSES.join(', ')}.`
      });
    }

    if (!record.timestamp || isNaN(Date.parse(record.timestamp))) {
      return res.status(400).json({
        success: false,
        message: `Validation Error at index ${i}: Missing or invalid ISO date 'timestamp'.`
      });
    }
  }

  next();
};

/**
 * @desc Middleware to validate query parameters for GET /api/logs
 */
export const validateQueryParams = (req, res, next) => {
  const { page, limit, startDate, endDate, severity, status } = req.query;

  // Validate Page
  if (page !== undefined) {
    const pageNum = parseInt(page, 10);
    if (isNaN(pageNum) || pageNum < 1) {
      return res.status(400).json({
        success: false,
        message: 'Validation Error: Parameter "page" must be a positive integer >= 1.'
      });
    }
  }

  // Validate Limit
  if (limit !== undefined) {
    const limitNum = parseInt(limit, 10);
    if (isNaN(limitNum) || limitNum < 1 || limitNum > 500) {
      return res.status(400).json({
        success: false,
        message: 'Validation Error: Parameter "limit" must be an integer between 1 and 500.'
      });
    }
  }

  // Validate Dates
  if (startDate && isNaN(Date.parse(startDate))) {
    return res.status(400).json({
      success: false,
      message: 'Validation Error: Parameter "startDate" must be a valid ISO date string.'
    });
  }

  if (endDate && isNaN(Date.parse(endDate))) {
    return res.status(400).json({
      success: false,
      message: 'Validation Error: Parameter "endDate" must be a valid ISO date string.'
    });
  }

  // Validate Severity Filter Values if provided
  if (severity) {
    const severities = severity.split(',').map((s) => s.trim());
    const invalid = severities.filter((s) => !VALID_SEVERITIES.includes(s));
    if (invalid.length > 0) {
      return res.status(400).json({
        success: false,
        message: `Validation Error: Invalid severity filter value(s): '${invalid.join(', ')}'. Allowed: ${VALID_SEVERITIES.join(', ')}.`
      });
    }
  }

  // Validate Status Filter Values if provided
  if (status) {
    const statuses = status.split(',').map((s) => s.trim());
    const invalid = statuses.filter((s) => !VALID_STATUSES.includes(s));
    if (invalid.length > 0) {
      return res.status(400).json({
        success: false,
        message: `Validation Error: Invalid status filter value(s): '${invalid.join(', ')}'. Allowed: ${VALID_STATUSES.join(', ')}.`
      });
    }
  }

  next();
};

/**
 * @desc Middleware to validate MongoDB ObjectId in route params
 */
export const validateLogId = (req, res, next) => {
  const { id } = req.params;

  if (!mongoose.Types.ObjectId.isValid(id)) {
    return res.status(400).json({
      success: false,
      message: `Validation Error: '${id}' is not a valid 24-character MongoDB ObjectId.`
    });
  }

  next();
};
