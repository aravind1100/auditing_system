import Log from '../models/Log.js';

/**
 * @desc    Bulk upload log records (accepts up to 10,000+ records)
 * @route   POST /api/logs/bulk
 * @access  Public
 */
export const bulkUploadLogs = async (req, res) => {
  try {
    const logs = req.body;

    if (!Array.isArray(logs) || logs.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Invalid input: Expected a non-empty JSON array of log records.'
      });
    }

    console.log(`Received bulk upload request with ${logs.length} logs...`);
    const startTime = Date.now();

    // Use insertMany with ordered: false for performance and fault-tolerance
    const result = await Log.insertMany(logs, { ordered: false });

    const timeTaken = ((Date.now() - startTime) / 1000).toFixed(2);

    res.status(201).json({
      success: true,
      message: `Successfully uploaded ${result.length} log records in ${timeTaken}s.`,
      count: result.length,
      timeTakenSeconds: parseFloat(timeTaken)
    });
  } catch (error) {
    console.error('Bulk upload error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to process bulk upload',
      error: error.message
    });
  }
};

/**
 * @desc    Get logs with search, filter, sorting & pagination
 * @route   GET /api/logs
 * @access  Public
 */
export const getLogs = async (req, res) => {
  try {
    const {
      search,
      severity,
      status,
      role,
      action,
      region,
      resourceType,
      startDate,
      endDate,
      sortBy = 'timestamp',
      sortOrder = 'desc',
      page = 1,
      limit = 10
    } = req.query;

    const query = {};

    // 1. Full-text / Regex Search across actor, action, resource, ipAddress
    if (search && search.trim() !== '') {
      const searchRegex = new RegExp(search.trim(), 'i');
      query.$or = [
        { actor: searchRegex },
        { action: searchRegex },
        { resource: searchRegex },
        { ipAddress: searchRegex }
      ];
    }

    // 2. Filter by Severity (supports comma-separated string e.g. "HIGH,CRITICAL")
    if (severity) {
      const severities = severity.split(',').map((s) => s.trim()).filter(Boolean);
      if (severities.length > 0) {
        query.severity = { $in: severities };
      }
    }

    // 3. Filter by Status (supports comma-separated string e.g. "Resolved,Unresolved")
    if (status) {
      const statuses = status.split(',').map((s) => s.trim()).filter(Boolean);
      if (statuses.length > 0) {
        query.status = { $in: statuses };
      }
    }

    // 4. Exact match filters
    if (role) query.role = role;
    if (action) query.action = action;
    if (region) query.region = region;
    if (resourceType) query.resourceType = resourceType;

    // 5. Date Range Filtering
    if (startDate || endDate) {
      query.timestamp = {};
      if (startDate) query.timestamp.$gte = new Date(startDate);
      if (endDate) query.timestamp.$lte = new Date(endDate);
    }

    // 6. Pagination & Sorting calculations
    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const limitNum = Math.min(500, Math.max(1, parseInt(limit, 10) || 10));
    const skip = (pageNum - 1) * limitNum;

    const sortOption = {};
    const order = sortOrder.toLowerCase() === 'asc' ? 1 : -1;
    sortOption[sortBy] = order;

    // Execute query and count concurrently
    const [logs, total] = await Promise.all([
      Log.find(query).sort(sortOption).skip(skip).limit(limitNum).lean(),
      Log.countDocuments(query)
    ]);

    res.status(200).json({
      success: true,
      count: logs.length,
      total,
      page: pageNum,
      limit: limitNum,
      totalPages: Math.ceil(total / limitNum) || 1,
      data: logs
    });
  } catch (error) {
    console.error('getLogs error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch logs',
      error: error.message
    });
  }
};

/**
 * @desc    Get aggregate statistics / analytics for logs
 * @route   GET /api/logs/stats
 * @access  Public
 */
export const getLogStats = async (req, res) => {
  try {
    const totalLogs = await Log.countDocuments();

    if (totalLogs === 0) {
      return res.status(200).json({
        success: true,
        data: {
          totalLogs: 0,
          severityCounts: {},
          statusCounts: {},
          topActions: [],
          recentCritical: []
        }
      });
    }

    // Run parallel aggregation pipelines for high performance
    const [severityAgg, statusAgg, topActionsAgg, recentCritical] = await Promise.all([
      Log.aggregate([
        { $group: { _id: '$severity', count: { $sum: 1 } } }
      ]),
      Log.aggregate([
        { $group: { _id: '$status', count: { $sum: 1 } } }
      ]),
      Log.aggregate([
        { $group: { _id: '$action', count: { $sum: 1 } } },
        { $sort: { count: -1 } },
        { $limit: 5 }
      ]),
      Log.find({ severity: 'CRITICAL' })
        .sort({ timestamp: -1 })
        .limit(5)
        .lean()
    ]);

    // Format aggregation output objects
    const severityCounts = { LOW: 0, MEDIUM: 0, HIGH: 0, CRITICAL: 0 };
    severityAgg.forEach((item) => {
      if (item._id) severityCounts[item._id] = item.count;
    });

    const statusCounts = { Resolved: 0, Unresolved: 0, Pending: 0, Investigating: 0 };
    statusAgg.forEach((item) => {
      if (item._id) statusCounts[item._id] = item.count;
    });

    res.status(200).json({
      success: true,
      data: {
        totalLogs,
        severityCounts,
        statusCounts,
        topActions: topActionsAgg.map((a) => ({ action: a._id, count: a.count })),
        recentCritical
      }
    });
  } catch (error) {
    console.error('getLogStats error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch log statistics',
      error: error.message
    });
  }
};

/**
 * @desc    Get single log record by ID
 * @route   GET /api/logs/:id
 * @access  Public
 */
export const getLogById = async (req, res) => {
  try {
    const log = await Log.findById(req.params.id).lean();

    if (!log) {
      return res.status(404).json({
        success: false,
        message: `Log record not found with ID: ${req.params.id}`
      });
    }

    res.status(200).json({
      success: true,
      data: log
    });
  } catch (error) {
    console.error('getLogById error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch log record',
      error: error.message
    });
  }
};

/**
 * @desc    Delete single log record by ID
 * @route   DELETE /api/logs/:id
 * @access  Public
 */
export const deleteLog = async (req, res) => {
  try {
    const log = await Log.findByIdAndDelete(req.params.id);

    if (!log) {
      return res.status(404).json({
        success: false,
        message: `Log record not found with ID: ${req.params.id}`
      });
    }

    res.status(200).json({
      success: true,
      message: 'Log record deleted successfully',
      id: req.params.id
    });
  } catch (error) {
    console.error('deleteLog error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete log record',
      error: error.message
    });
  }
};

/**
 * @desc    Delete / clear all log records from DB
 * @route   DELETE /api/logs/clear
 * @access  Public
 */
export const clearAllLogs = async (req, res) => {
  try {
    const result = await Log.deleteMany({});

    res.status(200).json({
      success: true,
      message: `Successfully cleared all ${result.deletedCount} log records from database.`,
      deletedCount: result.deletedCount
    });
  } catch (error) {
    console.error('clearAllLogs error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to clear log records',
      error: error.message
    });
  }
};

/**
 * @desc    Update log record status
 * @route   PATCH /api/logs/:id
 * @access  Public
 */
export const updateLogStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const validStatuses = ['Resolved', 'Unresolved', 'Pending', 'Investigating'];

    if (!status || !validStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: `Validation Error: Invalid status '${status}'. Allowed values: ${validStatuses.join(', ')}.`
      });
    }

    const log = await Log.findByIdAndUpdate(
      req.params.id,
      { status },
      { returnDocument: 'after', runValidators: true }
    );

    if (!log) {
      return res.status(404).json({
        success: false,
        message: `Log record not found with ID: ${req.params.id}`
      });
    }

    res.status(200).json({
      success: true,
      message: `Status updated to '${status}' successfully`,
      data: log
    });
  } catch (error) {
    console.error('updateLogStatus error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update log status',
      error: error.message
    });
  }
};



