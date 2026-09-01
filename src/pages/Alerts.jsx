import { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  AlertTriangle, Bell, BellOff, CheckCircle2, Clock, Filter,
  ChevronDown, ChevronUp, Search, Shield, X, Eye, ExternalLink,
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import toast from 'react-hot-toast';

// Mock alerts data
const MOCK_ALERTS = [
  {
    id: 'alert-001',
    title: 'Alternative route suggested',
    message: 'Recommended for balanced ETA and disruption exposure.',
    severity: 'low',
    status: 'active',
    type: 'route_alternative',
    shipmentId: 'SG-MMUHPYMS-H60U',
    carrier: 'Maersk',
    riskScore: 25,
    createdAt: new Date(Date.now() - 4 * 60 * 60 * 1000),
  },
  {
    id: 'alert-002',
    title: 'Alternative route suggested',
    message: 'Recommended for balanced ETA and disruption exposure.',
    severity: 'medium',
    status: 'active',
    type: 'route_alternative',
    shipmentId: 'FX-MMUHPYMS-SFCZ',
    carrier: 'FedEx',
    riskScore: 33,
    createdAt: new Date(Date.now() - 6 * 60 * 60 * 1000),
  },
  {
    id: 'alert-003',
    title: 'SLA Breach Imminent',
    message: 'Shipment at risk of missing SLA deadline by 6 hours',
    severity: 'critical',
    status: 'active',
    type: 'sla_breach_imminent',
    shipmentId: 'CMA-2024-007',
    carrier: 'CMA CGM',
    riskScore: 85,
    createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000),
  },
  {
    id: 'alert-004',
    title: 'Delay Predicted',
    message: 'Weather patterns may cause 4-5 hour delay in Chennai',
    severity: 'high',
    status: 'acknowledged',
    type: 'delay_predicted',
    shipmentId: 'MK-MMUHPRYS-66ED',
    carrier: 'Kuehne+Nagel',
    riskScore: 56,
    createdAt: new Date(Date.now() - 4 * 60 * 60 * 1000),
  },
  {
    id: 'alert-005',
    title: 'Weather Warning',
    message: 'Cyclone alert issued for Indian Ocean region',
    severity: 'high',
    status: 'active',
    type: 'weather_warning',
    shipmentId: 'MSC-2024-011',
    carrier: 'Maersk',
    riskScore: 68,
    createdAt: new Date(Date.now() - 1 * 60 * 60 * 1000),
  },
  {
    id: 'alert-006',
    title: 'Route Alternative',
    message: 'Suggested alternative route to avoid port congestion',
    severity: 'medium',
    status: 'acknowledged',
    type: 'route_alternative',
    shipmentId: 'RLY-2024-027',
    carrier: 'Russian Railways',
    riskScore: 62,
    createdAt: new Date(Date.now() - 8 * 60 * 60 * 1000),
  },
  {
    id: 'alert-007',
    title: 'Customs Delay Risk',
    message: 'Documentation incomplete - may cause customs clearance delay',
    severity: 'high',
    status: 'active',
    type: 'delay_predicted',
    shipmentId: 'SEA-2024-026',
    carrier: 'Maersk',
    riskScore: 71,
    createdAt: new Date(Date.now() - 12 * 60 * 60 * 1000),
  },
  {
    id: 'alert-008',
    title: 'Port Congestion Alert',
    message: 'High congestion expected at destination port',
    severity: 'high',
    status: 'active',
    type: 'delay_predicted',
    shipmentId: 'MAER-2024-029',
    carrier: 'Maersk',
    riskScore: 73,
    createdAt: new Date(Date.now() - 14 * 60 * 60 * 1000),
  },
  {
    id: 'alert-009',
    title: 'Carrier Capacity Issue',
    message: 'Carrier experiencing reduced capacity due to maintenance',
    severity: 'medium',
    status: 'resolved',
    type: 'delay_predicted',
    shipmentId: 'CMA-2024-021',
    carrier: 'CMA CGM',
    riskScore: 45,
    createdAt: new Date(Date.now() - 24 * 60 * 60 * 1000),
  },
  {
    id: 'alert-010',
    title: 'On Time Recovery',
    message: 'Shipment back on schedule after weather clearance',
    severity: 'low',
    status: 'resolved',
    type: 'delay_predicted',
    shipmentId: 'DHL-2024-014',
    carrier: 'DHL',
    riskScore: 22,
    createdAt: new Date(Date.now() - 24 * 60 * 60 * 1000),
  },
  {
    id: 'alert-011',
    title: 'Fuel Surcharge Alert',
    message: 'Fuel surcharge increased by 5% effective next week',
    severity: 'medium',
    status: 'acknowledged',
    type: 'route_alternative',
    shipmentId: 'UPS-2024-015',
    carrier: 'UPS',
    riskScore: 41,
    createdAt: new Date(Date.now() - 36 * 60 * 60 * 1000),
  },
  {
    id: 'alert-012',
    title: 'Border Crossing Delay',
    message: 'Increased border security checks causing delays',
    severity: 'high',
    status: 'active',
    type: 'delay_predicted',
    shipmentId: 'RLY-2024-019',
    carrier: 'Deutsche Bahn',
    riskScore: 54,
    createdAt: new Date(Date.now() - 18 * 60 * 60 * 1000),
  },
  {
    id: 'alert-013',
    title: 'Equipment Failure Risk',
    message: 'Temperature control equipment showing anomalies',
    severity: 'critical',
    status: 'active',
    type: 'sla_breach_imminent',
    shipmentId: 'DHL-2024-024',
    carrier: 'DHL',
    riskScore: 79,
    createdAt: new Date(Date.now() - 8 * 60 * 60 * 1000),
  },
  {
    id: 'alert-014',
    title: 'Political Unrest Alert',
    message: 'Political situation affecting route availability',
    severity: 'high',
    status: 'acknowledged',
    type: 'route_alternative',
    shipmentId: 'MAER-2024-020',
    carrier: 'Maersk',
    riskScore: 52,
    createdAt: new Date(Date.now() - 48 * 60 * 60 * 1000),
  },
  {
    id: 'alert-015',
    title: 'Strike Notice',
    message: 'Port workers strike announced for next week',
    severity: 'high',
    status: 'active',
    type: 'delay_predicted',
    shipmentId: 'CMA-2024-030',
    carrier: 'CMA CGM',
    riskScore: 64,
    createdAt: new Date(Date.now() - 32 * 60 * 60 * 1000),
  },
  {
    id: 'alert-016',
    title: 'Documentation Issue',
    message: 'Missing certificate of origin - will cause delay',
    severity: 'critical',
    status: 'active',
    type: 'sla_breach_imminent',
    shipmentId: 'HAP-2024-022',
    carrier: 'Hapag-Lloyd',
    riskScore: 82,
    createdAt: new Date(Date.now() - 6 * 60 * 60 * 1000),
  },
];

export default function Alerts() {
  const navigate = useNavigate();
  const [alerts, setAlerts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filterSeverity, setFilterSeverity] = useState('all');
  const [filterStatus, setFilterStatus] = useState('all');
  const [filterType, setFilterType] = useState('all');
  const [showFilters, setShowFilters] = useState(false);

  useEffect(() => {
    // Simulate loading
    setTimeout(() => {
      setAlerts(MOCK_ALERTS);
      setLoading(false);
    }, 600);
  }, []);

  const filtered = useMemo(() => {
    let result = [...alerts];
    if (search) {
      const q = search.toLowerCase();
      result = result.filter(a =>
        a.title?.toLowerCase().includes(q) ||
        a.message?.toLowerCase().includes(q) ||
        a.shipmentId?.toLowerCase().includes(q)
      );
    }
    if (filterSeverity !== 'all') result = result.filter(a => a.severity === filterSeverity);
    if (filterStatus !== 'all') result = result.filter(a => a.status === filterStatus);
    if (filterType !== 'all') result = result.filter(a => a.type === filterType);
    return result;
  }, [alerts, search, filterSeverity, filterStatus, filterType]);

  const stats = useMemo(() => ({
    total: alerts.length,
    active: alerts.filter(a => a.status === 'active').length,
    acknowledged: alerts.filter(a => a.status === 'acknowledged').length,
    resolved: alerts.filter(a => a.status === 'resolved').length,
    critical: alerts.filter(a => a.severity === 'critical').length,
    high: alerts.filter(a => a.severity === 'high').length,
  }), [alerts]);

  const handleAcknowledge = (alertId) => {
    setAlerts(prev => prev.map(a => a.id === alertId ? { ...a, status: 'acknowledged' } : a));
    toast.success('Alert acknowledged');
  };

  const handleResolve = (alertId) => {
    setAlerts(prev => prev.map(a => a.id === alertId ? { ...a, status: 'resolved' } : a));
    toast.success('Alert resolved');
  };

  const severityConfig = {
    critical: { bg: 'bg-red-50', border: 'border-red-200', icon: 'text-red-600', badge: 'badge-critical', ringColor: 'ring-red-500' },
    high: { bg: 'bg-orange-50', border: 'border-orange-200', icon: 'text-orange-600', badge: 'badge-high', ringColor: 'ring-orange-500' },
    medium: { bg: 'bg-amber-50', border: 'border-amber-200', icon: 'text-amber-600', badge: 'badge-medium', ringColor: 'ring-amber-500' },
    low: { bg: 'bg-green-50', border: 'border-green-200', icon: 'text-green-600', badge: 'badge-low', ringColor: 'ring-green-500' },
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-center">
          <div className="w-12 h-12 border-3 border-brand-200 border-t-brand-600 rounded-full animate-spin mx-auto mb-4" />
          <p className="text-slate-500 text-sm">Loading alerts...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4 sm:space-y-6 max-w-[1400px] mx-auto p-4 sm:p-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-800">Alerts</h1>
          <p className="text-slate-500 text-sm mt-0.5">Monitor and manage shipment warning alerts</p>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="stat-card py-4 p-4 sm:p-6 rounded-2xl border border-slate-200">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-red-50 flex items-center justify-center">
              <AlertTriangle className="w-5 h-5 text-red-600" />
            </div>
            <div>
              <p className="text-xl font-bold text-slate-800">{stats.active}</p>
              <p className="text-xs text-slate-500">Active</p>
            </div>
          </div>
        </div>
        <div className="stat-card py-4 p-4 sm:p-6 rounded-2xl border border-slate-200">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-50 flex items-center justify-center">
              <Bell className="w-5 h-5 text-amber-600" />
            </div>
            <div>
              <p className="text-xl font-bold text-slate-800">{stats.acknowledged}</p>
              <p className="text-xs text-slate-500">Acknowledged</p>
            </div>
          </div>
        </div>
        <div className="stat-card py-4 p-4 sm:p-6 rounded-2xl border border-slate-200">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-green-50 flex items-center justify-center">
              <CheckCircle2 className="w-5 h-5 text-green-600" />
            </div>
            <div>
              <p className="text-xl font-bold text-slate-800">{stats.resolved}</p>
              <p className="text-xs text-slate-500">Resolved</p>
            </div>
          </div>
        </div>
        <div className="stat-card py-4 p-4 sm:p-6 rounded-2xl border border-slate-200">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-purple-50 flex items-center justify-center">
              <Shield className="w-5 h-5 text-purple-600" />
            </div>
            <div>
              <p className="text-xl font-bold text-slate-800">{stats.critical}</p>
              <p className="text-xs text-slate-500">Critical</p>
            </div>
          </div>
        </div>
      </div>

      {/* Search & Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <label htmlFor="alerts-search" className="sr-only">Search alerts</label>
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            id="alerts-search"
            name="alertsSearch"
            type="text"
            placeholder="Search alerts..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-brand-500 text-sm"
          />
        </div>
        <button
          onClick={() => setShowFilters(!showFilters)}
          className={`btn-secondary flex items-center justify-center gap-2 text-sm w-full sm:w-auto px-4 py-2.5 rounded-xl border transition-colors ${showFilters ? 'bg-brand-50 border-brand-200 text-brand-700' : 'border-slate-200 hover:bg-slate-50'}`}
        >
          <Filter className="w-4 h-4" />
          Filters
        </button>
      </div>

      <AnimatePresence>
        {showFilters && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden"
          >
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4 p-3 sm:p-4 bg-white rounded-2xl border border-slate-200">
              <div>
                <label htmlFor="alerts-filter-severity" className="block text-xs font-medium text-slate-500 mb-1.5">Severity</label>
                <select id="alerts-filter-severity" name="filterSeverity" value={filterSeverity} onChange={e => setFilterSeverity(e.target.value)} className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-brand-500 text-sm">
                  <option value="all">All</option>
                  <option value="critical">Critical</option>
                  <option value="high">High</option>
                  <option value="medium">Medium</option>
                  <option value="low">Low</option>
                </select>
              </div>
              <div>
                <label htmlFor="alerts-filter-status" className="block text-xs font-medium text-slate-500 mb-1.5">Status</label>
                <select id="alerts-filter-status" name="filterStatus" value={filterStatus} onChange={e => setFilterStatus(e.target.value)} className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-brand-500 text-sm">
                  <option value="all">All</option>
                  <option value="active">Active</option>
                  <option value="acknowledged">Acknowledged</option>
                  <option value="resolved">Resolved</option>
                </select>
              </div>
              <div>
                <label htmlFor="alerts-filter-type" className="block text-xs font-medium text-slate-500 mb-1.5">Type</label>
                <select id="alerts-filter-type" name="filterType" value={filterType} onChange={e => setFilterType(e.target.value)} className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-brand-500 text-sm">
                  <option value="all">All</option>
                  <option value="sla_breach_imminent">SLA Breach</option>
                  <option value="delay_predicted">Delay Predicted</option>
                  <option value="weather_warning">Weather Warning</option>
                  <option value="route_alternative">Route Alternative</option>
                </select>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Alert List */}
      <div className="space-y-3">
        {filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20">
            <BellOff className="w-12 h-12 text-slate-300 mb-4" />
            <p className="text-lg font-medium text-slate-500">No alerts found</p>
            <p className="text-sm text-slate-400 mt-1">Try adjusting your filters</p>
          </div>
        ) : (
          filtered.map((alert, i) => {
            const config = severityConfig[alert.severity] || severityConfig.medium;
            const isActive = alert.status === 'active';
            const isAcknowledged = alert.status === 'acknowledged';
            return (
              <motion.div
                key={alert.id || i}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.03 }}
                className={`p-4 rounded-2xl border ${config.border} ${config.bg} ${isActive ? 'ring-1 ' + config.ringColor + '/30' : ''} transition-all`}
              >
                <div className="flex items-start gap-3 sm:gap-4">
                  <div className={`w-8 h-8 sm:w-10 sm:h-10 rounded-xl ${config.bg} flex items-center justify-center flex-shrink-0`}>
                    <AlertTriangle className={`w-5 h-5 ${config.icon}`} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2 sm:gap-4">
                      <div>
                        <div className="flex items-center gap-2 flex-wrap">
                          <h4 className="text-sm font-semibold text-slate-800">{alert.title}</h4>
                          <span className={`text-xs font-medium px-2 py-1 rounded-full ${
                            alert.severity === 'critical' ? 'bg-red-100 text-red-700' :
                            alert.severity === 'high' ? 'bg-orange-100 text-orange-700' :
                            alert.severity === 'medium' ? 'bg-amber-100 text-amber-700' :
                            'bg-green-100 text-green-700'
                          }`}>{alert.severity}</span>
                          <span className={`text-xs font-medium px-2 py-1 rounded-full ${
                            alert.status === 'active' ? 'bg-red-100 text-red-700' :
                            alert.status === 'acknowledged' ? 'bg-amber-100 text-amber-700' :
                            'bg-green-100 text-green-700'
                          }`}>{alert.status}</span>
                        </div>
                        <p className="text-sm text-slate-600 mt-1">{alert.message}</p>
                        <div className="flex items-center gap-4 mt-2 flex-wrap">
                          {alert.shipmentId && (
                            <button
                              onClick={() => navigate(`/dashboard/shipments/${alert.shipmentId}`)}
                              className="text-xs text-brand-600 hover:text-brand-700 font-medium flex items-center gap-1"
                            >
                              <ExternalLink className="w-3 h-3" />
                              {alert.shipmentId}
                            </button>
                          )}
                          {alert.carrier && (
                            <span className="text-xs text-slate-500">Carrier: {alert.carrier}</span>
                          )}
                          {alert.riskScore && (
                            <span className="text-xs text-slate-500">Risk: {alert.riskScore}%</span>
                          )}
                          {alert.createdAt && (
                            <span className="text-xs text-slate-400 flex items-center gap-1">
                              <Clock className="w-3 h-3" />
                              {alert.createdAt.toLocaleString()}
                            </span>
                          )}
                        </div>
                      </div>
                      <div className="flex items-center gap-2 flex-wrap sm:flex-nowrap w-full sm:w-auto mt-3 sm:mt-0">
                        {isActive && (
                          <button
                            onClick={() => handleAcknowledge(alert.id)}
                            className="px-3 py-1.5 text-xs font-medium rounded-lg bg-amber-100 text-amber-700 hover:bg-amber-200 transition-colors flex-1 sm:flex-none"
                          >
                            Acknowledge
                          </button>
                        )}
                        {(isActive || isAcknowledged) && (
                          <button
                            onClick={() => handleResolve(alert.id)}
                            className="px-3 py-1.5 text-xs font-medium rounded-lg bg-green-100 text-green-700 hover:bg-green-200 transition-colors flex-1 sm:flex-none"
                          >
                            Resolve
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </motion.div>
            );
          })
        )}
      </div>
    </div>
  );
}
