import { useState, useMemo } from 'react';
import {
  BarChart3, TrendingUp, TrendingDown, Package, AlertTriangle,
  Clock, CheckCircle2, Truck, ArrowUpRight, ArrowDownRight, Activity,
} from 'lucide-react';
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, AreaChart, Area, LineChart, Line, RadarChart,
  PolarGrid, PolarAngleAxis, Radar, Legend,
} from 'recharts';
import { motion } from 'framer-motion';

const COLORS = ['#ef4444', '#f97316', '#f59e0b', '#22c55e', '#6366f1'];

// Mock data
const WEEKLY_TREND_DATA = [
  { date: 'Mon', total: 180, delayed: 8, onTime: 172, riskAvg: 35 },
  { date: 'Tue', total: 195, delayed: 12, onTime: 183, riskAvg: 42 },
  { date: 'Wed', total: 162, delayed: 5, onTime: 157, riskAvg: 28 },
  { date: 'Thu', total: 208, delayed: 18, onTime: 190, riskAvg: 48 },
  { date: 'Fri', total: 176, delayed: 3, onTime: 173, riskAvg: 32 },
  { date: 'Sat', total: 188, delayed: 7, onTime: 181, riskAvg: 38 },
  { date: 'Sun', total: 152, delayed: 2, onTime: 150, riskAvg: 25 },
];

const CARRIER_DATA = [
  { carrier: 'FedEx', fullName: 'FedEx Express', total: 45, onTime: 42, delayed: 3, onTimeRate: 93, avgRisk: 28 },
  { carrier: 'DHL', fullName: 'DHL International', total: 38, onTime: 34, delayed: 4, onTimeRate: 89, avgRisk: 35 },
  { carrier: 'UPS', fullName: 'United Parcel Service', total: 42, onTime: 39, delayed: 3, onTimeRate: 93, avgRisk: 32 },
  { carrier: 'Maersk', fullName: 'Maersk Line', total: 35, onTime: 28, delayed: 7, onTimeRate: 80, avgRisk: 48 },
  { carrier: 'CMA CGM', fullName: 'CMA CGM Group', total: 28, onTime: 22, delayed: 6, onTimeRate: 79, avgRisk: 52 },
];

const RISK_DISTRIBUTION = [
  { name: 'Critical', value: 12, color: '#ef4444' },
  { name: 'High', value: 28, color: '#f97316' },
  { name: 'Medium', value: 45, color: '#f59e0b' },
  { name: 'Low', value: 288, color: '#22c55e' },
];

const MODE_DATA = [
  { mode: 'Air', count: 85, avgRisk: 32, avgDelay: 1 },
  { mode: 'Sea', count: 120, avgRisk: 48, avgDelay: 4 },
  { mode: 'Road', count: 95, avgRisk: 28, avgDelay: 2 },
  { mode: 'Rail', count: 45, avgRisk: 35, avgDelay: 3 },
];

const ROUTE_DATA = [
  { route: 'Shanghai → New York', count: 28, totalRisk: 980, delayed: 2, avgRisk: 35 },
  { route: 'Mumbai → London', count: 22, totalRisk: 1100, delayed: 4, avgRisk: 50 },
  { route: 'Rotterdam → Singapore', count: 18, totalRisk: 900, delayed: 3, avgRisk: 50 },
  { route: 'Berlin → Paris', count: 32, totalRisk: 800, delayed: 1, avgRisk: 25 },
  { route: 'Miami → Boston', count: 25, totalRisk: 225, delayed: 0, avgRisk: 9 },
  { route: 'Basel → Tokyo', count: 20, totalRisk: 120, delayed: 0, avgRisk: 6 },
];

export default function Analytics() {
  const [timeRange, setTimeRange] = useState('7d');

  const stats = useMemo(() => {
    const total = 373;
    const delayed = 60;
    const onTime = total - delayed;
    const avgDelay = 3;
    const slaAtRisk = 40;
    const onTimeRate = Math.round((onTime / total) * 100);
    return { total, delayed, onTime, avgDelay, slaAtRisk, onTimeRate };
  }, []);

  return (
    <div className="space-y-4 sm:space-y-6 max-w-[1600px] mx-auto p-4 sm:p-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-800">Analytics</h1>
          <p className="text-slate-500 text-xs sm:text-sm mt-0.5">Shipment performance and risk analytics</p>
        </div>
        <div className="flex items-center gap-1 bg-white rounded-xl border border-slate-200 p-1 w-full sm:w-auto overflow-x-auto">
          {['24h', '7d', '30d', '90d'].map(range => (
            <button
              key={range}
              onClick={() => setTimeRange(range)}
              className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap ${
                timeRange === range ? 'bg-brand-600 text-white' : 'text-slate-500 hover:text-slate-700'
              }`}
            >
              {range}
            </button>
          ))}
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 sm:gap-4">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="stat-card p-4 sm:p-6 rounded-2xl border border-slate-200">
          <div className="flex items-center gap-3">
            <Package className="w-8 h-8 text-brand-500" />
            <div>
              <p className="text-xl font-bold text-slate-800">{stats.total}</p>
              <p className="text-xs text-slate-500">Total</p>
            </div>
          </div>
        </motion.div>
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }} className="stat-card p-4 sm:p-6 rounded-2xl border border-slate-200">
          <div className="flex items-center gap-3">
            <CheckCircle2 className="w-8 h-8 text-green-500" />
            <div>
              <p className="text-xl font-bold text-slate-800">{stats.onTimeRate}%</p>
              <p className="text-xs text-slate-500">On-Time Rate</p>
            </div>
          </div>
        </motion.div>
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="stat-card p-4 sm:p-6 rounded-2xl border border-slate-200">
          <div className="flex items-center gap-3">
            <AlertTriangle className="w-8 h-8 text-red-500" />
            <div>
              <p className="text-xl font-bold text-slate-800">{stats.delayed}</p>
              <p className="text-xs text-slate-500">Delayed</p>
            </div>
          </div>
        </motion.div>
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }} className="stat-card p-4 sm:p-6 rounded-2xl border border-slate-200">
          <div className="flex items-center gap-3">
            <Clock className="w-8 h-8 text-amber-500" />
            <div>
              <p className="text-xl font-bold text-slate-800">{stats.avgDelay}h</p>
              <p className="text-xs text-slate-500">Avg Delay</p>
            </div>
          </div>
        </motion.div>
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="stat-card p-4 sm:p-6 rounded-2xl border border-slate-200">
          <div className="flex items-center gap-3">
            <TrendingUp className="w-8 h-8 text-purple-500" />
            <div>
              <p className="text-xl font-bold text-slate-800">{stats.slaAtRisk}</p>
              <p className="text-xs text-slate-500">SLA at Risk</p>
            </div>
          </div>
        </motion.div>
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 }} className="stat-card p-4 sm:p-6 rounded-2xl border border-slate-200">
          <div className="flex items-center gap-3">
            <Activity className="w-8 h-8 text-indigo-500" />
            <div>
              <p className="text-xl font-bold text-slate-800">12</p>
              <p className="text-xs text-slate-500">Active Alerts</p>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Charts Row 1 */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-6">
        {/* Weekly Trend */}
        <div className="lg:col-span-2 stat-card p-4 sm:p-6 rounded-2xl border border-slate-200">
          <h3 className="text-sm font-semibold text-slate-700 mb-4">Weekly Delivery Trend</h3>
          <div className="h-48 sm:h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={WEEKLY_TREND_DATA}>
                <defs>
                  <linearGradient id="gradTotal" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#6366f1" stopOpacity={0.1} />
                    <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="gradDelayed" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#ef4444" stopOpacity={0.1} />
                    <stop offset="95%" stopColor="#ef4444" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <XAxis dataKey="date" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#94a3b8' }} />
                <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#94a3b8' }} />
                <Tooltip contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 20px rgba(0,0,0,0.1)' }} />
                <Area type="monotone" dataKey="total" stroke="#6366f1" fill="url(#gradTotal)" strokeWidth={2} name="Total" />
                <Area type="monotone" dataKey="delayed" stroke="#ef4444" fill="url(#gradDelayed)" strokeWidth={2} name="Delayed" />
                <Legend />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Risk Pie */}
        <div className="stat-card p-4 sm:p-6 rounded-2xl border border-slate-200">
          <h3 className="text-sm font-semibold text-slate-700 mb-4">Risk Distribution</h3>
          <div className="h-52">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={RISK_DISTRIBUTION} cx="50%" cy="50%" innerRadius={50} outerRadius={75} paddingAngle={4} dataKey="value">
                  {RISK_DISTRIBUTION.map((entry, i) => <Cell key={i} fill={entry.color} stroke="none" />)}
                </Pie>
                <Tooltip contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 20px rgba(0,0,0,0.1)' }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="grid grid-cols-2 gap-2 mt-2">
            {RISK_DISTRIBUTION.map(r => (
              <div key={r.name} className="flex items-center gap-2 text-xs">
                <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: r.color }} />
                <span className="text-slate-500">{r.name}</span>
                <span className="font-semibold text-slate-700 ml-auto">{r.value}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Charts Row 2 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
        {/* Carrier Performance */}
        <div className="stat-card p-4 sm:p-6 rounded-2xl border border-slate-200">
          <h3 className="text-sm font-semibold text-slate-700 mb-4">Carrier Performance</h3>
          <div className="h-56 sm:h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={CARRIER_DATA} layout="vertical" margin={{ left: 10 }}>
                <XAxis type="number" axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: '#94a3b8' }} />
                <YAxis type="category" dataKey="carrier" axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: '#64748b' }} width={90} />
                <Tooltip contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 20px rgba(0,0,0,0.1)' }} />
                <Bar dataKey="onTime" stackId="a" fill="#22c55e" radius={[0, 0, 0, 0]} name="On Time" />
                <Bar dataKey="delayed" stackId="a" fill="#ef4444" radius={[0, 4, 4, 0]} name="Delayed" />
                <Legend />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Transport Mode Analysis */}
        <div className="stat-card p-4 sm:p-6 rounded-2xl border border-slate-200">
          <h3 className="text-sm font-semibold text-slate-700 mb-4">Transport Mode Analysis</h3>
          <div className="h-56 sm:h-72">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart outerRadius={78} data={MODE_DATA}>
                <PolarGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <PolarAngleAxis dataKey="mode" tick={{ fontSize: 12, fill: '#64748b' }} />
                <Radar name="Avg Risk" dataKey="avgRisk" stroke="#6366f1" fill="#6366f1" fillOpacity={0.15} strokeWidth={2} />
                <Radar name="Count" dataKey="count" stroke="#22c55e" fill="#22c55e" fillOpacity={0.1} strokeWidth={2} />
                <Legend />
                <Tooltip contentStyle={{ borderRadius: '12px', border: 'none' }} />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Bottom Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
        {/* High-Risk Routes */}
        <div className="stat-card p-4 sm:p-6 rounded-2xl border border-slate-200">
          <h3 className="text-sm font-semibold text-slate-700 mb-4">Highest Risk Routes</h3>
          <div className="space-y-3">
            {ROUTE_DATA.map((r, i) => (
              <div key={i} className="flex items-center gap-3">
                <span className="text-xs font-mono text-slate-400 w-5">{i + 1}.</span>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-slate-700 truncate">{r.route}</p>
                  <div className="flex items-center gap-2 mt-1">
                    <div className="flex-1 h-1.5 bg-slate-100 rounded-full overflow-hidden">
                      <div
                        className="h-full rounded-full"
                        style={{
                          width: `${r.avgRisk}%`,
                          backgroundColor: r.avgRisk >= 60 ? '#ef4444' : r.avgRisk >= 40 ? '#f59e0b' : '#22c55e',
                        }}
                      />
                    </div>
                    <span className="text-xs font-semibold text-slate-600">{r.avgRisk}%</span>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-xs text-slate-500">{r.count} shipments</p>
                  <p className="text-xs text-red-500">{r.delayed} delayed</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Performance Summary */}
        <div className="stat-card p-4 sm:p-6 rounded-2xl border border-slate-200">
          <h3 className="text-sm font-semibold text-slate-700 mb-4">Performance Summary</h3>
          <div className="space-y-4">
            <div>
              <div className="flex items-center justify-between mb-1">
                <p className="text-sm text-slate-600">On-Time Delivery Rate</p>
                <p className="text-sm font-bold text-green-600">{stats.onTimeRate}%</p>
              </div>
              <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                <div className="h-full bg-green-500 rounded-full" style={{ width: `${stats.onTimeRate}%` }} />
              </div>
            </div>
            <div>
              <div className="flex items-center justify-between mb-1">
                <p className="text-sm text-slate-600">Delayed Shipments</p>
                <p className="text-sm font-bold text-red-600">{((stats.delayed / stats.total) * 100).toFixed(1)}%</p>
              </div>
              <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                <div className="h-full bg-red-500 rounded-full" style={{ width: `${(stats.delayed / stats.total) * 100}%` }} />
              </div>
            </div>
            <div>
              <div className="flex items-center justify-between mb-1">
                <p className="text-sm text-slate-600">SLA Compliance</p>
                <p className="text-sm font-bold text-blue-600">{(((stats.total - stats.slaAtRisk) / stats.total) * 100).toFixed(1)}%</p>
              </div>
              <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                <div className="h-full bg-blue-500 rounded-full" style={{ width: `${((stats.total - stats.slaAtRisk) / stats.total) * 100}%` }} />
              </div>
            </div>
            <div className="pt-4 border-t border-slate-100">
              <p className="text-xs text-slate-600 mb-3">Key Metrics</p>
              <div className="grid grid-cols-2 gap-3">
                <div className="bg-slate-50 rounded-lg p-3">
                  <p className="text-xs text-slate-500">Avg Delay</p>
                  <p className="text-lg font-bold text-slate-800">{stats.avgDelay}h</p>
                </div>
                <div className="bg-slate-50 rounded-lg p-3">
                  <p className="text-xs text-slate-500">Total Shipments</p>
                  <p className="text-lg font-bold text-slate-800">{stats.total}</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
