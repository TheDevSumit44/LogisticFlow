import { useState, useEffect, useMemo } from 'react';
import {
  Package, AlertTriangle, TrendingUp, Clock, Shield, Activity,
  ArrowUpRight, ArrowDownRight, ChevronRight, Zap, Eye,
} from 'lucide-react';
import { PieChart, Pie, Cell, ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip, BarChart, Bar } from 'recharts';
import { motion } from 'framer-motion';

const fadeUp = { initial: { opacity: 0, y: 20 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.4 } };

export default function DashboardHome() {
  const [shipments] = useState([]);
  const [alerts] = useState([]);
  const [trendData] = useState([
    { date: 'Mon', shipments: 180, atRisk: 8 },
    { date: 'Tue', shipments: 195, atRisk: 12 },
    { date: 'Wed', shipments: 162, atRisk: 5 },
    { date: 'Thu', shipments: 208, atRisk: 18 },
    { date: 'Fri', shipments: 176, atRisk: 3 },
    { date: 'Sat', shipments: 188, atRisk: 7 },
    { date: 'Sun', shipments: 152, atRisk: 2 },
  ]);

  const stats = useMemo(() => {
    return { total: 1247, critical: 5, high: 18, atRisk: 23, onTrack: 1224, avgRisk: 42, activeAlerts: 5 };
  }, []);

  const riskDistribution = useMemo(() => [
    { name: 'Critical', value: 5, color: '#ef4444' },
    { name: 'High', value: 18, color: '#f97316' },
    { name: 'Medium', value: 45, color: '#f59e0b' },
    { name: 'Low', value: 1179, color: '#22c55e' },
  ], []);

  return (
    <div className="space-y-4 sm:space-y-6 max-w-[1600px] mx-auto p-4 sm:p-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-800">Command Center</h1>
          <p className="text-slate-500 text-xs sm:text-sm mt-0.5">AI-powered supply chain risk overview</p>
        </div>
        <div className="flex items-center gap-2 self-start sm:self-auto">
          <span className="flex items-center gap-1.5 px-3 py-1.5 bg-green-50 text-green-700 rounded-full text-xs font-medium">
            <span className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse" /> System Online
          </span>
        </div>
      </div>

      {/* KPI Cards */}
      <motion.div {...fadeUp} className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div className="stat-card p-4 sm:p-6">
          <div className="flex items-center justify-between mb-2 sm:mb-3">
            <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-xl bg-brand-50 flex items-center justify-center">
              <Package className="w-4 h-4 sm:w-5 sm:h-5 text-brand-600" />
            </div>
            <span className="flex items-center gap-1 text-[10px] sm:text-xs font-medium text-green-600">
              <ArrowUpRight className="w-3 h-3" /> +12%
            </span>
          </div>
          <p className="text-lg sm:text-2xl font-bold text-slate-800">{stats.total}</p>
          <p className="text-xs sm:text-sm text-slate-500">Total Shipments</p>
        </div>

        <div className="stat-card p-4 sm:p-6 border-l-4 border-l-red-400">
          <div className="flex items-center justify-between mb-2 sm:mb-3">
            <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-xl bg-red-50 flex items-center justify-center">
              <AlertTriangle className="w-4 h-4 sm:w-5 sm:h-5 text-red-600" />
            </div>
            <span className="flex items-center gap-1 text-[10px] sm:text-xs font-medium text-red-600">
              <ArrowUpRight className="w-3 h-3" /> 5 critical
            </span>
          </div>
          <p className="text-lg sm:text-2xl font-bold text-slate-800">{stats.atRisk}</p>
          <p className="text-xs sm:text-sm text-slate-500">At Risk</p>
        </div>

        <div className="stat-card p-4 sm:p-6">
          <div className="flex items-center justify-between mb-2 sm:mb-3">
            <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-xl bg-amber-50 flex items-center justify-center">
              <Activity className="w-4 h-4 sm:w-5 sm:h-5 text-amber-600" />
            </div>
            <span className="text-[10px] sm:text-xs font-medium text-amber-600">Moderate</span>
          </div>
          <p className="text-lg sm:text-2xl font-bold text-slate-800">{stats.avgRisk}%</p>
          <p className="text-xs sm:text-sm text-slate-500">Avg Risk Score</p>
        </div>

        <div className="stat-card p-4 sm:p-6">
          <div className="flex items-center justify-between mb-2 sm:mb-3">
            <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-xl bg-green-50 flex items-center justify-center">
              <Shield className="w-4 h-4 sm:w-5 sm:h-5 text-green-600" />
            </div>
            <span className="flex items-center gap-1 text-[10px] sm:text-xs font-medium text-green-600">
              <ArrowDownRight className="w-3 h-3" /> -8%
            </span>
          </div>
          <p className="text-lg sm:text-2xl font-bold text-slate-800">{stats.onTrack}</p>
          <p className="text-xs sm:text-sm text-slate-500">On Track</p>
        </div>
      </motion.div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-6">
        {/* Risk Distribution Pie */}
        <motion.div {...fadeUp} transition={{ delay: 0.1 }} className="stat-card">
          <h3 className="text-sm font-semibold text-slate-700 mb-4">Risk Distribution</h3>
          <div className="h-44 sm:h-52">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={riskDistribution} cx="50%" cy="50%" innerRadius={45} outerRadius={70} paddingAngle={4} dataKey="value">
                  {riskDistribution.map((entry, i) => (
                    <Cell key={i} fill={entry.color} stroke="none" />
                  ))}
                </Pie>
                <Tooltip contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 20px rgba(0,0,0,0.1)', fontSize: '13px' }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="flex flex-wrap justify-center gap-x-4 gap-y-1 mt-2">
            {riskDistribution.map(r => (
              <div key={r.name} className="flex items-center gap-1.5">
                <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: r.color }} />
                <span className="text-xs text-slate-500">{r.name} ({r.value})</span>
              </div>
            ))}
          </div>
        </motion.div>

        {/* Shipment Trend */}
        <motion.div {...fadeUp} transition={{ delay: 0.15 }} className="stat-card lg:col-span-2">
          <h3 className="text-sm font-semibold text-slate-700 mb-4">Shipment Volume & Risk Trend</h3>
          <div className="h-48 sm:h-56">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={trendData}>
                <defs>
                  <linearGradient id="shipGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#6366f1" stopOpacity={0.15} />
                    <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="riskGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#ef4444" stopOpacity={0.15} />
                    <stop offset="95%" stopColor="#ef4444" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <XAxis dataKey="date" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#94a3b8' }} />
                <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#94a3b8' }} />
                <Tooltip contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 20px rgba(0,0,0,0.1)', fontSize: '13px' }} />
                <Area type="monotone" dataKey="shipments" stroke="#6366f1" fill="url(#shipGrad)" strokeWidth={2} name="Shipments" />
                <Area type="monotone" dataKey="atRisk" stroke="#ef4444" fill="url(#riskGrad)" strokeWidth={2} name="At Risk" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </motion.div>
      </div>

      {/* Welcome Card */}
      <motion.div {...fadeUp} transition={{ delay: 0.2 }} className="stat-card bg-gradient-to-r from-brand-50 to-indigo-50 border-brand-200">
        <h2 className="text-lg font-bold text-slate-900 mb-2">Welcome to LogisticFlow Week 2</h2>
        <p className="text-slate-600 text-sm mb-4">
          Dashboard and Settings are now available. Navigate using the sidebar to manage your profile and preferences.
        </p>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="bg-white rounded-lg p-4 border border-brand-100">
            <p className="text-sm font-semibold text-slate-900">Week 2 Complete</p>
            <p className="text-xs text-slate-600 mt-1">Dashboard + Settings pages with sidebar navigation</p>
          </div>
          <div className="bg-white rounded-lg p-4 border border-brand-100">
            <p className="text-sm font-semibold text-slate-900">Coming Soon</p>
            <p className="text-xs text-slate-600 mt-1">Week 3: Shipments, Alerts, and Analytics</p>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
