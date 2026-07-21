import { useState, useEffect, useCallback } from 'react';
import {
  Search,
  Filter,
  RefreshCw,
  Trash2,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  ShieldAlert,
  AlertTriangle,
  CheckCircle2,
  Clock,
  Activity,
  Eye,
  X,
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
  Layers,
  Database
} from 'lucide-react';
import { fetchLogs, fetchLogStats, updateLogStatus, deleteLog, clearAllLogs } from '../services/api';

export default function LogDashboard({ refreshTrigger }) {
  const [logs, setLogs] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Filter & Search & Pagination state
  const [searchTerm, setSearchTerm] = useState('');
  const [activeSearch, setActiveSearch] = useState('');
  const [severityFilter, setSeverityFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [sortBy, setSortBy] = useState('timestamp');
  const [sortOrder, setSortOrder] = useState('desc');
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);

  // Selected Log Modal state
  const [selectedLog, setSelectedLog] = useState(null);
  const [confirmClearModal, setConfirmClearModal] = useState(false);

  // Load stats
  const loadStats = async () => {
    try {
      const res = await fetchLogStats();
      if (res.success) {
        setStats(res.data);
      }
    } catch (err) {
      console.error('Failed to fetch stats:', err);
    }
  };

  // Load logs
  const loadLogs = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = {
        page,
        limit,
        sortBy,
        sortOrder,
      };

      if (activeSearch.trim()) params.search = activeSearch.trim();
      if (severityFilter) params.severity = severityFilter;
      if (statusFilter) params.status = statusFilter;

      const res = await fetchLogs(params);
      if (res.success) {
        setLogs(res.data);
        setTotal(res.total);
        setTotalPages(res.totalPages || 1);
      } else {
        throw new Error(res.message || 'Failed to load logs');
      }
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Error fetching audit logs.');
    } finally {
      setLoading(false);
    }
  }, [page, limit, sortBy, sortOrder, activeSearch, severityFilter, statusFilter]);

  // Initial load and refresh triggers
  useEffect(() => {
    loadLogs();
    loadStats();
  }, [loadLogs, refreshTrigger]);

  // Handle Search Submission
  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setPage(1);
    setActiveSearch(searchTerm);
  };

  const handleResetFilters = () => {
    setSearchTerm('');
    setActiveSearch('');
    setSeverityFilter('');
    setStatusFilter('');
    setSortBy('timestamp');
    setSortOrder('desc');
    setPage(1);
  };

  // Handle Column Header Sort
  const handleSort = (field) => {
    if (sortBy === field) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortBy(field);
      setSortOrder('desc');
    }
    setPage(1);
  };

  // Handle Single Delete
  const handleDeleteLog = async (id) => {
    if (!window.confirm('Are you sure you want to delete this audit record?')) return;
    try {
      await deleteLog(id);
      loadLogs();
      loadStats();
    } catch (err) {
      alert(`Delete failed: ${err.response?.data?.message || err.message}`);
    }
  };

  // Handle Clear All
  const handleClearAll = async () => {
    try {
      await clearAllLogs();
      setConfirmClearModal(false);
      loadLogs();
      loadStats();
    } catch (err) {
      alert(`Clear failed: ${err.response?.data?.message || err.message}`);
    }
  };

  // Handle Status Update
  const handleStatusChange = async (id, newStatus) => {
    try {
      // Optimistic local state update
      setLogs((prevLogs) =>
        prevLogs.map((item) => (item._id === id ? { ...item, status: newStatus } : item))
      );
      if (selectedLog && selectedLog._id === id) {
        setSelectedLog((prev) => ({ ...prev, status: newStatus }));
      }

      await updateLogStatus(id, newStatus);
      loadStats();
    } catch (err) {
      alert(`Failed to update status: ${err.response?.data?.message || err.message}`);
      loadLogs();
    }
  };


  // Date & Time formatting helper
  const formatDateTime = (dateString) => {
    if (!dateString) return 'N/A';
    const date = new Date(dateString);
    if (isNaN(date.getTime())) return dateString;
    return date.toLocaleString('en-US', {
      year: 'numeric',
      month: 'short',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: true
    });
  };

  // Severity Badge Helper
  const getSeverityBadge = (severity) => {
    switch (severity) {
      case 'CRITICAL':
        return (
          <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-red-500/15 text-red-400 border border-red-500/30 flex items-center gap-1 w-fit shadow-sm shadow-red-950">
            <span className="w-1.5 h-1.5 rounded-full bg-red-400 animate-ping"></span>
            CRITICAL
          </span>
        );
      case 'HIGH':
        return (
          <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-amber-500/15 text-amber-400 border border-amber-500/30 w-fit">
            HIGH
          </span>
        );
      case 'MEDIUM':
        return (
          <span className="px-2.5 py-1 rounded-full text-xs font-medium bg-yellow-500/15 text-yellow-300 border border-yellow-500/30 w-fit">
            MEDIUM
          </span>
        );
      case 'LOW':
      default:
        return (
          <span className="px-2.5 py-1 rounded-full text-xs font-medium bg-blue-500/15 text-blue-300 border border-blue-500/30 w-fit">
            LOW
          </span>
        );
    }
  };

  // Status Badge Helper
  const getStatusBadge = (status) => {
    switch (status) {
      case 'Resolved':
        return (
          <span className="px-2.5 py-1 rounded-full text-xs font-medium bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 flex items-center gap-1 w-fit">
            <CheckCircle2 className="w-3 h-3" /> Resolved
          </span>
        );
      case 'Unresolved':
        return (
          <span className="px-2.5 py-1 rounded-full text-xs font-medium bg-rose-500/15 text-rose-300 border border-rose-500/30 flex items-center gap-1 w-fit">
            <ShieldAlert className="w-3 h-3" /> Unresolved
          </span>
        );
      case 'Investigating':
        return (
          <span className="px-2.5 py-1 rounded-full text-xs font-medium bg-purple-500/15 text-purple-300 border border-purple-500/30 flex items-center gap-1 w-fit">
            <Activity className="w-3 h-3 animate-spin" /> Investigating
          </span>
        );
      case 'Pending':
      default:
        return (
          <span className="px-2.5 py-1 rounded-full text-xs font-medium bg-sky-500/15 text-sky-300 border border-sky-500/30 flex items-center gap-1 w-fit">
            <Clock className="w-3 h-3" /> Pending
          </span>
        );
    }
  };

  return (
    <div className="w-full space-y-6">
      {/* Metrics Bar */}
      {stats && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="glass-card p-4 rounded-xl border border-slate-800 flex items-center justify-between">
            <div>
              <p className="text-xs text-slate-400 font-medium">Total Ingested Logs</p>
              <h3 className="text-2xl font-bold text-white mt-1">
                {stats.totalLogs?.toLocaleString() || 0}
              </h3>
            </div>
            <div className="w-10 h-10 rounded-xl bg-indigo-500/10 text-indigo-400 flex items-center justify-center border border-indigo-500/20">
              <Database className="w-5 h-5" />
            </div>
          </div>

          <div className="glass-card p-4 rounded-xl border border-slate-800 flex items-center justify-between">
            <div>
              <p className="text-xs text-slate-400 font-medium">Critical Alerts</p>
              <h3 className="text-2xl font-bold text-red-400 mt-1">
                {stats.severityCounts?.CRITICAL?.toLocaleString() || 0}
              </h3>
            </div>
            <div className="w-10 h-10 rounded-xl bg-red-500/10 text-red-400 flex items-center justify-center border border-red-500/20">
              <ShieldAlert className="w-5 h-5" />
            </div>
          </div>

          <div className="glass-card p-4 rounded-xl border border-slate-800 flex items-center justify-between">
            <div>
              <p className="text-xs text-slate-400 font-medium">Unresolved Threats</p>
              <h3 className="text-2xl font-bold text-rose-400 mt-1">
                {stats.statusCounts?.Unresolved?.toLocaleString() || 0}
              </h3>
            </div>
            <div className="w-10 h-10 rounded-xl bg-rose-500/10 text-rose-400 flex items-center justify-center border border-rose-500/20">
              <AlertTriangle className="w-5 h-5" />
            </div>
          </div>

          <div className="glass-card p-4 rounded-xl border border-slate-800 flex items-center justify-between">
            <div>
              <p className="text-xs text-slate-400 font-medium">Top Activity Action</p>
              <h3 className="text-sm font-bold text-emerald-400 mt-1 truncate max-w-[150px]">
                {stats.topActions?.[0]?.action || 'N/A'}
              </h3>
              <span className="text-[10px] text-slate-500">
                {stats.topActions?.[0]?.count ? `${stats.topActions[0].count} events` : ''}
              </span>
            </div>
            <div className="w-10 h-10 rounded-xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center border border-emerald-500/20">
              <Activity className="w-5 h-5" />
            </div>
          </div>
        </div>
      )}

      {/* Control Bar: Search & Filter Inputs */}
      <div className="glass-panel p-4 sm:p-5 rounded-2xl border border-slate-800 space-y-4">
        <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3 sm:gap-4">
          {/* Search Bar */}
          <form onSubmit={handleSearchSubmit} className="flex-1 w-full flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search by actor email, action, resource, or IP..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full bg-slate-900/80 text-white pl-9 pr-4 py-2 text-xs sm:text-sm rounded-xl border border-slate-700/80 focus:outline-none focus:border-indigo-500 transition-colors"
              />
              {searchTerm && (
                <button
                  type="button"
                  onClick={() => {
                    setSearchTerm('');
                    setActiveSearch('');
                    setPage(1);
                  }}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>
            <button
              type="submit"
              className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-xs sm:text-sm font-medium rounded-xl transition-all shadow-md shadow-indigo-600/20 text-center"
            >
              Search
            </button>
          </form>

          {/* Action Buttons */}
          <div className="flex flex-wrap items-center gap-2 w-full md:w-auto justify-start sm:justify-end">
            <button
              onClick={() => {
                loadLogs();
                loadStats();
              }}
              className="px-3 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white rounded-xl text-xs font-medium border border-slate-700/60 transition-colors flex items-center gap-1.5"
              title="Refresh Data"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} /> Refresh
            </button>

            {(activeSearch || severityFilter || statusFilter) && (
              <button
                onClick={handleResetFilters}
                className="px-3 py-2 bg-slate-800 hover:bg-slate-700 text-amber-400 rounded-xl text-xs font-medium border border-slate-700/60 transition-colors flex items-center gap-1.5"
              >
                <X className="w-3.5 h-3.5" /> Clear Filters
              </button>
            )}

            {total > 0 && (
              <button
                onClick={() => setConfirmClearModal(true)}
                className="px-3 py-2 bg-red-500/10 hover:bg-red-500/20 text-red-400 rounded-xl text-xs font-medium border border-red-500/30 transition-colors flex items-center gap-1.5"
              >
                <Trash2 className="w-3.5 h-3.5" /> Clear All DB
              </button>
            )}
          </div>
        </div>

        {/* Filters Row */}
        <div className="flex flex-wrap items-center gap-2 sm:gap-3 pt-3 border-t border-slate-800/80 text-xs">
          <span className="text-slate-400 flex items-center gap-1 font-medium shrink-0">
            <Filter className="w-3.5 h-3.5 text-indigo-400" /> Filters:
          </span>

          {/* Severity Dropdown */}
          <select
            value={severityFilter}
            onChange={(e) => {
              setSeverityFilter(e.target.value);
              setPage(1);
            }}
            className="bg-slate-900 border border-slate-700/80 text-slate-200 rounded-lg px-2.5 py-1.5 focus:outline-none focus:border-indigo-500 flex-1 sm:flex-initial"
          >
            <option value="">All Severities</option>
            <option value="CRITICAL">CRITICAL</option>
            <option value="HIGH">HIGH</option>
            <option value="MEDIUM">MEDIUM</option>
            <option value="LOW">LOW</option>
          </select>

          {/* Status Dropdown */}
          <select
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setPage(1);
            }}
            className="bg-slate-900 border border-slate-700/80 text-slate-200 rounded-lg px-2.5 py-1.5 focus:outline-none focus:border-indigo-500 flex-1 sm:flex-initial"
          >
            <option value="">All Statuses</option>
            <option value="Unresolved">Unresolved</option>
            <option value="Investigating">Investigating</option>
            <option value="Pending">Pending</option>
            <option value="Resolved">Resolved</option>
          </select>

          {/* Rows per page selector */}
          <div className="sm:ml-auto flex items-center gap-2 text-slate-400 shrink-0">
            <span>Show</span>
            <select
              value={limit}
              onChange={(e) => {
                setLimit(Number(e.target.value));
                setPage(1);
              }}
              className="bg-slate-900 border border-slate-700/80 text-slate-200 rounded-lg px-2 py-1 focus:outline-none focus:border-indigo-500"
            >
              <option value={10}>10</option>
              <option value={25}>25</option>
              <option value={50}>50</option>
              <option value={100}>100</option>
            </select>
            <span>entries</span>
          </div>
        </div>
      </div>

      {/* Main Log Data Table */}
      <div className="glass-panel rounded-2xl border border-slate-800 overflow-hidden shadow-2xl">
        {error && (
          <div className="p-4 bg-red-500/10 border-b border-red-500/30 text-red-300 text-xs flex items-center gap-2">
            <ShieldAlert className="w-4 h-4 text-red-400 shrink-0" />
            {error}
          </div>
        )}

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-slate-900/90 text-slate-400 font-semibold border-b border-slate-800 uppercase tracking-wider">
                <th
                  onClick={() => handleSort('timestamp')}
                  className="py-3.5 px-4 cursor-pointer hover:text-white transition-colors"
                >
                  <div className="flex items-center gap-1.5">
                    Date & Time
                    {sortBy === 'timestamp' ? (
                      sortOrder === 'asc' ? <ArrowUp className="w-3 h-3 text-indigo-400" /> : <ArrowDown className="w-3 h-3 text-indigo-400" />
                    ) : (
                      <ArrowUpDown className="w-3 h-3 opacity-40" />
                    )}
                  </div>
                </th>
                <th
                  onClick={() => handleSort('actor')}
                  className="py-3.5 px-4 cursor-pointer hover:text-white transition-colors"
                >
                  <div className="flex items-center gap-1.5">
                    Actor & Role
                    {sortBy === 'actor' ? (
                      sortOrder === 'asc' ? <ArrowUp className="w-3 h-3 text-indigo-400" /> : <ArrowDown className="w-3 h-3 text-indigo-400" />
                    ) : (
                      <ArrowUpDown className="w-3 h-3 opacity-40" />
                    )}
                  </div>
                </th>
                <th
                  onClick={() => handleSort('action')}
                  className="py-3.5 px-4 cursor-pointer hover:text-white transition-colors"
                >
                  <div className="flex items-center gap-1.5">
                    Action
                    {sortBy === 'action' ? (
                      sortOrder === 'asc' ? <ArrowUp className="w-3 h-3 text-indigo-400" /> : <ArrowDown className="w-3 h-3 text-indigo-400" />
                    ) : (
                      <ArrowUpDown className="w-3 h-3 opacity-40" />
                    )}
                  </div>
                </th>
                <th className="py-3.5 px-4">Target Resource</th>
                <th className="py-3.5 px-4">IP & Region</th>
                <th
                  onClick={() => handleSort('severity')}
                  className="py-3.5 px-4 cursor-pointer hover:text-white transition-colors"
                >
                  <div className="flex items-center gap-1.5">
                    Severity
                    {sortBy === 'severity' ? (
                      sortOrder === 'asc' ? <ArrowUp className="w-3 h-3 text-indigo-400" /> : <ArrowDown className="w-3 h-3 text-indigo-400" />
                    ) : (
                      <ArrowUpDown className="w-3 h-3 opacity-40" />
                    )}
                  </div>
                </th>
                <th
                  onClick={() => handleSort('status')}
                  className="py-3.5 px-4 cursor-pointer hover:text-white transition-colors"
                >
                  <div className="flex items-center gap-1.5">
                    Status
                    {sortBy === 'status' ? (
                      sortOrder === 'asc' ? <ArrowUp className="w-3 h-3 text-indigo-400" /> : <ArrowDown className="w-3 h-3 text-indigo-400" />
                    ) : (
                      <ArrowUpDown className="w-3 h-3 opacity-40" />
                    )}
                  </div>
                </th>
                <th className="py-3.5 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 text-slate-300 font-mono">
              {loading ? (
                <tr>
                  <td colSpan="8" className="py-12 text-center text-slate-400">
                    <RefreshCw className="w-6 h-6 animate-spin mx-auto text-indigo-400 mb-2" />
                    Loading system audit records...
                  </td>
                </tr>
              ) : logs.length === 0 ? (
                <tr>
                  <td colSpan="8" className="py-12 text-center text-slate-400">
                    <Layers className="w-8 h-8 text-slate-600 mx-auto mb-2" />
                    <p className="font-semibold text-slate-300">No Audit Logs Found</p>
                    <p className="text-xs text-slate-500 mt-1">
                      {total === 0 ? 'Upload a dataset using the Bulk Ingestion tab to get started.' : 'Try adjusting your search query or filters.'}
                    </p>
                  </td>
                </tr>
              ) : (
                logs.map((log) => (
                  <tr key={log._id} className="hover:bg-slate-900/60 transition-colors">
                    <td className="py-3 px-4 whitespace-nowrap font-sans">
                      <div className="font-medium text-slate-200">{formatDateTime(log.timestamp)}</div>
                      <span className="text-[10px] text-slate-500 font-mono">{new Date(log.timestamp).toISOString()}</span>
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap font-sans">
                      <div className="font-medium text-slate-200">{log.actor}</div>
                      <span className="text-[10px] text-slate-500 uppercase tracking-wide font-mono">
                        {log.role}
                      </span>
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap font-semibold text-indigo-300">
                      {log.action}
                    </td>
                    <td className="py-3 px-4 font-mono text-slate-400 truncate max-w-[200px]" title={log.resource}>
                      {log.resource}
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap font-sans">
                      <div className="text-slate-300 font-mono text-[11px]">{log.ipAddress}</div>
                      <span className="text-[10px] text-slate-500">{log.region}</span>
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap font-sans">
                      {getSeverityBadge(log.severity)}
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap font-sans">
                      <select
                        value={log.status}
                        onChange={(e) => handleStatusChange(log._id, e.target.value)}
                        className="bg-slate-900 border border-slate-700 text-slate-200 rounded-lg text-xs px-2 py-1 focus:outline-none focus:border-indigo-500 cursor-pointer font-medium hover:bg-slate-800 transition-colors"
                      >
                        <option value="Unresolved">❌ Unresolved</option>
                        <option value="Investigating">🔍 Investigating</option>
                        <option value="Pending">⏳ Pending</option>
                        <option value="Resolved">✅ Resolved</option>
                      </select>
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap text-right font-sans">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          onClick={() => setSelectedLog(log)}
                          className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition-colors"
                          title="View JSON Payload"
                        >
                          <Eye className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => handleDeleteLog(log._id)}
                          className="p-1.5 rounded-lg bg-red-500/10 hover:bg-red-500/20 text-red-400 transition-colors"
                          title="Delete Record"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Table Footer Pagination */}
        <div className="bg-slate-900/90 px-4 py-3 border-t border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-400">
          <div>
            Showing <strong className="text-slate-200">{logs.length > 0 ? (page - 1) * limit + 1 : 0}</strong> to{' '}
            <strong className="text-slate-200">{Math.min(page * limit, total)}</strong> of{' '}
            <strong className="text-indigo-400">{total.toLocaleString()}</strong> audit entries
          </div>

          <div className="flex items-center gap-1.5">
            <button
              onClick={() => setPage(1)}
              disabled={page === 1 || loading}
              className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 disabled:opacity-40 text-slate-300 disabled:cursor-not-allowed"
              title="First Page"
            >
              <ChevronsLeft className="w-4 h-4" />
            </button>
            <button
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={page === 1 || loading}
              className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 disabled:opacity-40 text-slate-300 disabled:cursor-not-allowed flex items-center gap-1 px-2.5 font-medium"
            >
              <ChevronLeft className="w-4 h-4" /> Prev
            </button>

            <span className="px-3 py-1 rounded-lg bg-slate-950 font-medium text-slate-200 border border-slate-800">
              Page {page} of {totalPages}
            </span>

            <button
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              disabled={page >= totalPages || loading}
              className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 disabled:opacity-40 text-slate-300 disabled:cursor-not-allowed flex items-center gap-1 px-2.5 font-medium"
            >
              Next <ChevronRight className="w-4 h-4" />
            </button>
            <button
              onClick={() => setPage(totalPages)}
              disabled={page >= totalPages || loading}
              className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 disabled:opacity-40 text-slate-300 disabled:cursor-not-allowed"
              title="Last Page"
            >
              <ChevronsRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Modal: View Single Log Payload */}
      {selectedLog && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="glass-panel w-full max-w-2xl rounded-2xl border border-slate-800 overflow-hidden shadow-2xl animate-in fade-in zoom-in duration-150">
            <div className="px-6 py-4 border-b border-slate-800 flex items-center justify-between bg-slate-900/80">
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <Eye className="w-4 h-4 text-indigo-400" /> Audit Log Detail Record
              </h3>
              <button
                onClick={() => setSelectedLog(null)}
                className="text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-800 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-6 space-y-4 max-h-[70vh] overflow-y-auto">
              <div className="grid grid-cols-3 gap-3 text-xs">
                <div className="p-3 bg-slate-900/60 rounded-xl border border-slate-800">
                  <span className="text-slate-500 block">Record ID:</span>
                  <span className="font-mono text-slate-200 select-all truncate block">{selectedLog._id}</span>
                </div>
                <div className="p-3 bg-slate-900/60 rounded-xl border border-slate-800">
                  <span className="text-slate-500 block font-medium">Date & Time:</span>
                  <span className="font-semibold text-indigo-300 block truncate">{formatDateTime(selectedLog.timestamp)}</span>
                  <span className="text-[10px] text-slate-500 font-mono block mt-0.5 truncate">{new Date(selectedLog.timestamp).toISOString()}</span>
                </div>
                <div className="p-3 bg-slate-900/60 rounded-xl border border-slate-800">
                  <span className="text-slate-500 block mb-1">Update Status:</span>
                  <select
                    value={selectedLog.status}
                    onChange={(e) => handleStatusChange(selectedLog._id, e.target.value)}
                    className="w-full bg-slate-950 border border-slate-700 text-slate-200 rounded-lg text-xs px-2 py-1 focus:outline-none focus:border-indigo-500 cursor-pointer font-medium"
                  >
                    <option value="Unresolved">Unresolved</option>
                    <option value="Investigating">Investigating</option>
                    <option value="Pending">Pending</option>
                    <option value="Resolved">Resolved</option>
                  </select>
                </div>
              </div>

              <div>
                <span className="text-xs font-semibold text-slate-400 block mb-2">Raw JSON Representation:</span>
                <pre className="text-xs font-mono bg-slate-950 p-4 rounded-xl text-slate-200 border border-slate-800 overflow-x-auto select-all">
                  {JSON.stringify(selectedLog, null, 2)}
                </pre>
              </div>
            </div>
            <div className="px-6 py-3 border-t border-slate-800 bg-slate-900/60 flex justify-end">
              <button
                onClick={() => setSelectedLog(null)}
                className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-white rounded-xl text-xs font-medium transition-colors"
              >
                Close Window
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal: Confirm Clear All Database */}
      {confirmClearModal && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="glass-panel w-full max-w-md rounded-2xl border border-red-500/30 overflow-hidden shadow-2xl p-6 text-center space-y-4">
            <div className="w-12 h-12 rounded-full bg-red-500/20 text-red-400 flex items-center justify-center mx-auto ring-1 ring-red-500/30">
              <AlertTriangle className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-white">Clear All Log Records?</h3>
              <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                This will permanently delete all <strong className="text-white">{total.toLocaleString()}</strong> audit log documents from your MongoDB collection. This operation cannot be undone.
              </p>
            </div>
            <div className="flex items-center gap-3 pt-2">
              <button
                onClick={() => setConfirmClearModal(false)}
                className="flex-1 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-medium rounded-xl transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleClearAll}
                className="flex-1 py-2.5 bg-red-600 hover:bg-red-500 text-white text-xs font-semibold rounded-xl transition-all shadow-lg shadow-red-600/30"
              >
                Confirm Delete All
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
