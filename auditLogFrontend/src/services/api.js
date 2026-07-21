import axios from 'axios';

// Create a centralized Axios instance
const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

/**
 * Fetch logs with search, filtering, sorting, and pagination
 * @param {Object} params - { search, severity, status, sortBy, sortOrder, page, limit, startDate, endDate }
 */
export const fetchLogs = async (params = {}) => {
  const response = await api.get('/logs', { params });
  return response.data;
};

/**
 * Fetch aggregate log statistics for dashboard overview
 */
export const fetchLogStats = async () => {
  const response = await api.get('/logs/stats');
  return response.data;
};

/**
 * Bulk upload array of JSON log records
 * @param {Array} logsArray
 */
export const bulkUploadLogs = async (logsArray) => {
  const response = await api.post('/logs/bulk', logsArray, {
    maxBodyLength: Infinity,
    maxContentLength: Infinity,
  });
  return response.data;
};

/**
 * Update single log record status
 * @param {string} id
 * @param {string} status
 */
export const updateLogStatus = async (id, status) => {
  const response = await api.patch(`/logs/${id}`, { status });
  return response.data;
};

/**
 * Delete single log record by ID
 * @param {string} id
 */
export const deleteLog = async (id) => {
  const response = await api.delete(`/logs/${id}`);
  return response.data;
};

/**
 * Clear all log records in database
 */
export const clearAllLogs = async () => {
  const response = await api.delete('/logs/clear');
  return response.data;
};

export default api;

