import { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
  Package, Search, Filter, ChevronDown, ChevronUp,
  Plane, Ship, Truck, Train, Shuffle, Eye, MapPin, Clock, AlertTriangle,
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { getShipments, subscribeToShipments } from '../services/firestoreService';
import toast from 'react-hot-toast';

const modeIcons = { air: Plane, sea: Ship, road: Truck, rail: Train, multimodal: Shuffle };

function getRiskLevel(score) {
  if (score >= 70) return 'critical';
  if (score >= 50) return 'high';
  if (score >= 30) return 'medium';
  return 'low';
}

function getRiskColor(score) {
  if (score >= 70) return '#ef4444';
  if (score >= 50) return '#f97316';
  if (score >= 30) return '#f59e0b';
  return '#22c55e';
}
  {
    id: 'ship-001',
    trackingId: 'FX-MMUHPMYS-BRMR',
    product: 'Fashion Apparel',
    origin: 'Shanghai, China',
    destination: 'Los Angeles, USA',
    carrier: 'DB Schenker',
    mode: 'sea',
    status: 'at_port',
    riskScore: 57,
    eta: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000),
    customer: 'Fashion Retail Co',
    estimatedDelay: 2,
  },
  {
    id: 'ship-002',
    trackingId: 'MK-MMUHPRYS-66ED',
    product: 'Textile Materials',
    origin: 'Chennai, India',
    destination: 'Colombo, Sri Lanka',
    carrier: 'Kuehne+Nagel',
    mode: 'rail',
    status: 'out_for_delivery',
    riskScore: 56,
    eta: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000),
    customer: 'Textile Mills Ltd',
    estimatedDelay: 1,
  },
  {
    id: 'ship-003',
    trackingId: 'DH-MMUHPYR-SCJF',
    product: 'Auto Parts',
    origin: 'Busan, South Korea',
    destination: 'Vancouver, Canada',
    carrier: 'Kuehne+Nagel',
    mode: 'air',
    status: 'at_port',
    riskScore: 50,
    eta: new Date(Date.now() + 8 * 24 * 60 * 60 * 1000),
    customer: 'Auto Components Inc',
    estimatedDelay: 0,
  },
  {
    id: 'ship-004',
    trackingId: 'MK-MMUHPYRS-CY31',
    product: 'Medical Equipment',
    origin: 'Busan, South Korea',
    destination: 'Vancouver, Canada',
    carrier: 'Kuehne+Nagel',
    mode: 'air',
    status: 'delayed',
    riskScore: 49,
    eta: new Date(Date.now() + 9 * 24 * 60 * 60 * 1000),
    customer: 'Medical Devices Corp',
    estimatedDelay: 3,
  },
  {
    id: 'ship-005',
    trackingId: 'MK-MMUHPYRS-RBZ0',
    product: 'Solar Panels',
    origin: 'Busan, South Korea',
    destination: 'Vancouver, Canada',
    carrier: 'Hapag-Lloyd',
    mode: 'sea',
    status: 'in_transit',
    riskScore: 47,
    eta: new Date(Date.now() + 12 * 24 * 60 * 60 * 1000),
    customer: 'Green Energy Ltd',
    estimatedDelay: 0,
  },
  {
    id: 'ship-006',
    trackingId: 'DH-MMUHPYB-QELZ',
    product: 'Construction Materials',
    origin: 'Busan, South Korea',
    destination: 'Vancouver, Canada',
    carrier: 'CMA CGM',
    mode: 'air',
    status: 'out_for_delivery',
    riskScore: 44,
    eta: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
    customer: 'Construction Co',
    estimatedDelay: 0,
  },
  {
    id: 'ship-007',
    trackingId: 'FX-MMUHPYMS-SFCZ',
    product: 'Fashion Apparel',
    origin: 'Los Angeles, USA',
    destination: 'Chicago, USA',
    carrier: 'FedEx',
    mode: 'rail',
    status: 'in_transit',
    riskScore: 39,
    eta: new Date(Date.now() + 4 * 24 * 60 * 60 * 1000),
    customer: 'Fashion Brand Inc',
    estimatedDelay: 0,
  },
  {
    id: 'ship-008',
    trackingId: 'SG-MMUHPYMS-H60U',
    product: 'Electronics',
    origin: 'Singapore, Singapore',
    destination: 'Dubai, UAE',
    carrier: 'Maersk',
    mode: 'sea',
    status: 'in_transit',
    riskScore: 25,
    eta: new Date(Date.now() + 6 * 24 * 60 * 60 * 1000),
    customer: 'Electronics Trading',
    estimatedDelay: 0,
  },
  {
    id: 'ship-009',
    trackingId: 'HK-MMUHPYMS-K92L',
    product: 'Machinery',
    origin: 'Hong Kong, China',
    destination: 'Mumbai, India',
    carrier: 'Evergreen Marine',
    mode: 'sea',
    status: 'at_port',
    riskScore: 33,
    eta: new Date(Date.now() + 9 * 24 * 60 * 60 * 1000),
    customer: 'Machinery Exports',
    estimatedDelay: 1,
  },
  {
    id: 'ship-010',
    trackingId: 'CMA-2024-007',
    product: 'Furniture',
    origin: 'Guangzhou, China',
    destination: 'Los Angeles, USA',
    carrier: 'CMA CGM',
    mode: 'sea',
    status: 'delayed',
    riskScore: 85,
    eta: new Date(Date.now() + 25 * 24 * 60 * 60 * 1000),
    customer: 'Furniture Plus',
    estimatedDelay: 8,
  },
  {
    id: 'ship-011',
    trackingId: 'MSC-2024-011',
    product: 'Chemicals',
    origin: 'Rotterdam, Netherlands',
    destination: 'Singapore, Singapore',
    carrier: 'Maersk',
    mode: 'sea',
    status: 'customs_clearance',
    riskScore: 68,
    eta: new Date(Date.now() + 21 * 24 * 60 * 60 * 1000),
    customer: 'Chem Global',
    estimatedDelay: 5,
  },
  {
    id: 'ship-012',
    trackingId: 'FDX-2024-012',
    product: 'Pharmaceuticals',
    origin: 'Basel, Switzerland',
    destination: 'Tokyo, Japan',
    carrier: 'FedEx',
    mode: 'air',
    status: 'delivered',
    riskScore: 5,
    eta: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
    customer: 'Pharma Inc',
    estimatedDelay: 0,
  },
  {
    id: 'ship-013',
    trackingId: 'TNT-2024-013',
    product: 'Fresh Produce',
    origin: 'Miami, USA',
    destination: 'Boston, USA',
    carrier: 'UPS',
    mode: 'road',
    status: 'out_for_delivery',
    riskScore: 8,
    eta: new Date(Date.now() + 1 * 24 * 60 * 60 * 1000),
    customer: 'Fresh Foods',
    estimatedDelay: 0,
  },
  {
    id: 'ship-014',
    trackingId: 'DHL-2024-014',
    product: 'Electronics',
    origin: 'Shenzhen, China',
    destination: 'Frankfurt, Germany',
    carrier: 'DHL',
    mode: 'air',
    status: 'in_transit',
    riskScore: 22,
    eta: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000),
    customer: 'Tech Export Co',
    estimatedDelay: 0,
  },
  {
    id: 'ship-015',
    trackingId: 'UPS-2024-015',
    product: 'Apparel',
    origin: 'Vietnam, Vietnam',
    destination: 'New York, USA',
    carrier: 'UPS',
    mode: 'sea',
    status: 'at_port',
    riskScore: 41,
    eta: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000),
    customer: 'Apparel Global',
    estimatedDelay: 2,
  },
  {
    id: 'ship-016',
    trackingId: 'SEA-2024-016',
    product: 'Steel Products',
    origin: 'Kolkata, India',
    destination: 'Port Said, Egypt',
    carrier: 'Evergreen Marine',
    mode: 'sea',
    status: 'in_transit',
    riskScore: 35,
    eta: new Date(Date.now() + 18 * 24 * 60 * 60 * 1000),
    customer: 'Steel Industries',
    estimatedDelay: 1,
  },
  {
    id: 'ship-017',
    trackingId: 'FX-2024-017',
    product: 'Documents',
    origin: 'London, UK',
    destination: 'Paris, France',
    carrier: 'FedEx',
    mode: 'road',
    status: 'in_transit',
    riskScore: 12,
    eta: new Date(Date.now() + 1 * 24 * 60 * 60 * 1000),
    customer: 'Legal Services',
    estimatedDelay: 0,
  },
  {
    id: 'ship-018',
    trackingId: 'AIR-2024-018',
    product: 'Luxury Goods',
    origin: 'Milan, Italy',
    destination: 'Dubai, UAE',
    carrier: 'Air France',
    mode: 'air',
    status: 'delivered',
    riskScore: 8,
    eta: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000),
    customer: 'Luxury Brands',
    estimatedDelay: 0,
  },
  {
    id: 'ship-019',
    trackingId: 'RLY-2024-019',
    product: 'Industrial Equipment',
    origin: 'Berlin, Germany',
    destination: 'Prague, Czech Republic',
    carrier: 'Deutsche Bahn',
    mode: 'rail',
    status: 'at_port',
    riskScore: 28,
    eta: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000),
    customer: 'Industrial Corp',
    estimatedDelay: 0,
  },
  {
    id: 'ship-020',
    trackingId: 'MAER-2024-020',
    product: 'Containers',
    origin: 'Antwerp, Belgium',
    destination: 'Shanghai, China',
    carrier: 'Maersk',
    mode: 'sea',
    status: 'in_transit',
    riskScore: 52,
    eta: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
    customer: 'Logistics Global',
    estimatedDelay: 3,
  },
  {
    id: 'ship-021',
    trackingId: 'CMA-2024-021',
    product: 'Textiles',
    origin: 'Bangkok, Thailand',
    destination: 'Los Angeles, USA',
    carrier: 'CMA CGM',
    mode: 'sea',
    status: 'in_transit',
    riskScore: 45,
    eta: new Date(Date.now() + 16 * 24 * 60 * 60 * 1000),
    customer: 'Textile Exports',
    estimatedDelay: 1,
  },
  {
    id: 'ship-022',
    trackingId: 'HAP-2024-022',
    product: 'Automotive',
    origin: 'Stuttgart, Germany',
    destination: 'Shanghai, China',
    carrier: 'Hapag-Lloyd',
    mode: 'sea',
    status: 'at_port',
    riskScore: 38,
    eta: new Date(Date.now() + 28 * 24 * 60 * 60 * 1000),
    customer: 'Auto Manufacturer',
    estimatedDelay: 0,
  },
  {
    id: 'ship-023',
    trackingId: 'EVG-2024-023',
    product: 'Electronics Components',
    origin: 'Taipei, Taiwan',
    destination: 'Singapore, Singapore',
    carrier: 'Evergreen Marine',
    mode: 'sea',
    status: 'in_transit',
    riskScore: 19,
    eta: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
    customer: 'Electronics Supplier',
    estimatedDelay: 0,
  },
  {
    id: 'ship-024',
    trackingId: 'DHL-2024-024',
    product: 'Medical Supplies',
    origin: 'Amsterdam, Netherlands',
    destination: 'Beijing, China',
    carrier: 'DHL',
    mode: 'air',
    status: 'in_transit',
    riskScore: 15,
    eta: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000),
    customer: 'Medical Distributor',
    estimatedDelay: 0,
  },
  {
    id: 'ship-025',
    trackingId: 'FDX-2024-025',
    product: 'Samples',
    origin: 'New York, USA',
    destination: 'London, UK',
    carrier: 'FedEx',
    mode: 'air',
    status: 'delivered',
    riskScore: 6,
    eta: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
    customer: 'Sample Exchange',
    estimatedDelay: 0,
  },
  {
    id: 'ship-026',
    trackingId: 'SEA-2024-026',
    product: 'Consumer Goods',
    origin: 'Jebel Ali, UAE',
    destination: 'Rotterdam, Netherlands',
    carrier: 'Maersk',
    mode: 'sea',
    status: 'delayed',
    riskScore: 71,
    eta: new Date(Date.now() + 22 * 24 * 60 * 60 * 1000),
    customer: 'Consumer Brands',
    estimatedDelay: 6,
  },
  {
    id: 'ship-027',
    trackingId: 'RLY-2024-027',
    product: 'Spare Parts',
    origin: 'Moscow, Russia',
    destination: 'Beijing, China',
    carrier: 'Russian Railways',
    mode: 'rail',
    status: 'in_transit',
    riskScore: 62,
    eta: new Date(Date.now() + 20 * 24 * 60 * 60 * 1000),
    customer: 'Parts Distributor',
    estimatedDelay: 4,
  },
  {
    id: 'ship-028',
    trackingId: 'AIR-2024-028',
    product: 'Fresh Fish',
    origin: 'Reykjavik, Iceland',
    destination: 'Copenhagen, Denmark',
    carrier: 'Iceland Air',
    mode: 'air',
    status: 'out_for_delivery',
    riskScore: 9,
    eta: new Date(Date.now() + 1 * 24 * 60 * 60 * 1000),
    customer: 'Seafood Exports',
    estimatedDelay: 0,
  },
  {
    id: 'ship-029',
    trackingId: 'MAER-2024-029',
    product: 'Oil & Gas Equipment',
    origin: 'Baku, Azerbaijan',
    destination: 'London, UK',
    carrier: 'Maersk',
    mode: 'sea',
    status: 'at_port',
    riskScore: 73,
    eta: new Date(Date.now() + 19 * 24 * 60 * 60 * 1000),
    customer: 'Energy Corp',
    estimatedDelay: 5,
  },
  {
    id: 'ship-030',
    trackingId: 'CMA-2024-030',
    product: 'Beverages',
    origin: 'Buenos Aires, Argentina',
    destination: 'Shanghai, China',
    carrier: 'CMA CGM',
    mode: 'sea',
    status: 'in_transit',
    riskScore: 48,
    eta: new Date(Date.now() + 35 * 24 * 60 * 60 * 1000),
    customer: 'Beverage Co',
    estimatedDelay: 2,
  },
];

function getRiskLevel(score) {
  if (score >= 70) return 'critical';
  if (score >= 50) return 'high';
  if (score >= 30) return 'medium';
  return 'low';
}

function getRiskColor(score) {
  if (score >= 70) return '#ef4444';
  if (score >= 50) return '#f97316';
  if (score >= 30) return '#f59e0b';
  return '#22c55e';
}

export default function Shipments() {
  const navigate = useNavigate();
  const [shipments, setShipments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filterRisk, setFilterRisk] = useState('all');
  const [filterStatus, setFilterStatus] = useState('all');
  const [filterMode, setFilterMode] = useState('all');
  const [filterCarrier, setFilterCarrier] = useState('all');
  const [sortBy, setSortBy] = useState('riskScore');
  const [sortDir, setSortDir] = useState('desc');
  const [showFilters, setShowFilters] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const perPage = 12;

  // Load initial data from Firestore
  useEffect(() => {
    async function load() {
      try {
        const data = await getShipments();
        setShipments(data);
      } catch (e) {
        console.error('Shipments load failed:', e);
        toast.error('Unable to load shipments');
        setShipments([]);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  // Subscribe to real-time updates from Firestore
  useEffect(() => {
    if (loading) return;
    const unsub = subscribeToShipments((docs) => {
      setShipments(docs);
    });
    return () => unsub();
  }, [loading]);

  const carriers = useMemo(() => [...new Set(shipments.map(s => s.carrier))].sort(), [shipments]);

  const filtered = useMemo(() => {
    let result = [...shipments];
    if (search) {
      const q = search.toLowerCase();
      result = result.filter(s =>
        s.trackingId?.toLowerCase().includes(q) ||
        s.origin?.toLowerCase().includes(q) ||
        s.destination?.toLowerCase().includes(q) ||
        s.carrier?.toLowerCase().includes(q) ||
        s.product?.toLowerCase().includes(q) ||
        s.customer?.toLowerCase().includes(q)
      );
    }
    if (filterRisk !== 'all') result = result.filter(s => getRiskLevel(s.riskScore) === filterRisk);
    if (filterStatus !== 'all') result = result.filter(s => s.status === filterStatus);
    if (filterMode !== 'all') result = result.filter(s => s.mode === filterMode);
    if (filterCarrier !== 'all') result = result.filter(s => s.carrier === filterCarrier);
    
    result.sort((a, b) => {
      let aVal = a[sortBy], bVal = b[sortBy];
      if (typeof aVal === 'string') { aVal = aVal.toLowerCase(); bVal = (bVal || '').toLowerCase(); }
      if (aVal < bVal) return sortDir === 'asc' ? -1 : 1;
      if (aVal > bVal) return sortDir === 'asc' ? 1 : -1;
      return 0;
    });
    return result;
  }, [shipments, search, filterRisk, filterStatus, filterMode, filterCarrier, sortBy, sortDir]);

  const totalPages = Math.ceil(filtered.length / perPage);
  const paginated = filtered.slice((currentPage - 1) * perPage, currentPage * perPage);

  useEffect(() => { setCurrentPage(1); }, [search, filterRisk, filterStatus, filterMode, filterCarrier]);

  const toggleSort = (field) => {
    if (sortBy === field) setSortDir(d => d === 'asc' ? 'desc' : 'asc');
    else { setSortBy(field); setSortDir('desc'); }
  };

  const statusColors = {
    in_transit: 'bg-blue-100 text-blue-700',
    at_port: 'bg-purple-100 text-purple-700',
    customs_clearance: 'bg-amber-100 text-amber-700',
    out_for_delivery: 'bg-indigo-100 text-indigo-700',
    delivered: 'bg-green-100 text-green-700',
    delayed: 'bg-red-100 text-red-700',
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-center">
          <div className="w-12 h-12 border-3 border-brand-200 border-t-brand-600 rounded-full animate-spin mx-auto mb-4" />
          <p className="text-slate-500 text-sm">Loading shipments...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4 sm:space-y-6 max-w-[1600px] mx-auto p-4 sm:p-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-800">Shipments</h1>
          <p className="text-slate-500 text-sm mt-0.5">{filtered.length} shipments found</p>
        </div>
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 sm:gap-3 w-full sm:w-auto">
          <div className="relative flex-1 sm:w-72">
            <label htmlFor="shipments-search" className="sr-only">Search shipments</label>
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              id="shipments-search"
              name="shipmentsSearch"
              type="text"
              placeholder="Search shipments..."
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
            {showFilters ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
          </button>
        </div>
      </div>

      {/* Filters */}
      <AnimatePresence>
        {showFilters && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden"
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 p-4 bg-white rounded-2xl border border-slate-200 shadow-sm">
              <div>
                <label htmlFor="shipments-filter-risk" className="block text-xs font-medium text-slate-500 mb-1.5">Risk Level</label>
                <select id="shipments-filter-risk" name="filterRisk" value={filterRisk} onChange={e => setFilterRisk(e.target.value)} className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-brand-500 text-sm">
                  <option value="all">All Risks</option>
                  <option value="critical">Critical</option>
                  <option value="high">High</option>
                  <option value="medium">Medium</option>
                  <option value="low">Low</option>
                </select>
              </div>
              <div>
                <label htmlFor="shipments-filter-status" className="block text-xs font-medium text-slate-500 mb-1.5">Status</label>
                <select id="shipments-filter-status" name="filterStatus" value={filterStatus} onChange={e => setFilterStatus(e.target.value)} className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-brand-500 text-sm">
                  <option value="all">All Statuses</option>
                  <option value="in_transit">In Transit</option>
                  <option value="at_port">At Port</option>
                  <option value="customs_clearance">Customs</option>
                  <option value="out_for_delivery">Out for Delivery</option>
                  <option value="delivered">Delivered</option>
                  <option value="delayed">Delayed</option>
                </select>
              </div>
              <div>
                <label htmlFor="shipments-filter-mode" className="block text-xs font-medium text-slate-500 mb-1.5">Mode</label>
                <select id="shipments-filter-mode" name="filterMode" value={filterMode} onChange={e => setFilterMode(e.target.value)} className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-brand-500 text-sm">
                  <option value="all">All Modes</option>
                  <option value="air">Air</option>
                  <option value="sea">Sea</option>
                  <option value="road">Road</option>
                  <option value="rail">Rail</option>
                  <option value="multimodal">Multimodal</option>
                </select>
              </div>
              <div>
                <label htmlFor="shipments-filter-carrier" className="block text-xs font-medium text-slate-500 mb-1.5">Carrier</label>
                <select id="shipments-filter-carrier" name="filterCarrier" value={filterCarrier} onChange={e => setFilterCarrier(e.target.value)} className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-brand-500 text-sm">
                  <option value="all">All Carriers</option>
                  {carriers.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        {filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-slate-400">
            <Package className="w-12 h-12 mb-4 text-slate-300" />
            <p className="text-lg font-medium text-slate-500">No shipments found</p>
            <p className="text-sm mt-1">Try adjusting your filters or search query</p>
          </div>
        ) : (
          <>
            {/* Mobile View */}
            <div className="md:hidden divide-y divide-slate-100">
              {paginated.map((s, i) => {
                const ModeIcon = modeIcons[s.mode] || Package;
                const riskLevel = getRiskLevel(s.riskScore);
                return (
                  <button
                    key={s.trackingId || i}
                    onClick={() => navigate(`/dashboard/shipments/${s.id}`)}
                    className="w-full text-left p-4 hover:bg-slate-50 transition-colors"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-slate-700 font-mono truncate">{s.trackingId}</p>
                        <p className="text-xs text-slate-400 truncate mt-0.5">{s.product}</p>
                      </div>
                      <span className={`badge ${statusColors[s.status] || 'bg-slate-100 text-slate-600'} flex-shrink-0`}>
                        {s.status?.replace(/_/g, ' ')}
                      </span>
                    </div>

                    <div className="flex items-center gap-1 text-sm text-slate-600 mt-2">
                      <MapPin className="w-3.5 h-3.5 text-slate-400 flex-shrink-0" />
                      <span className="truncate">{s.origin?.split(',')[0]}</span>
                      <span className="text-slate-300">→</span>
                      <span className="truncate">{s.destination?.split(',')[0]}</span>
                    </div>

                    <div className="grid grid-cols-2 gap-3 mt-3 text-xs">
                      <div className="flex items-center gap-1.5 text-slate-500">
                        <ModeIcon className="w-3.5 h-3.5" />
                        <span className="capitalize">{s.mode}</span>
                      </div>
                      <div className="flex items-center gap-1 text-slate-500 justify-end">
                        <Clock className="w-3.5 h-3.5" />
                        {s.eta ? s.eta.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) : 'N/A'}
                      </div>
                    </div>

                    <div className="mt-3">
                      <div className="flex items-center justify-between mb-1">
                        <p className="text-[11px] text-slate-400">Risk</p>
                        <p className="text-xs font-semibold" style={{ color: getRiskColor(s.riskScore) }}>{s.riskScore}%</p>
                      </div>
                      <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                        <div className="h-full rounded-full" style={{ width: `${s.riskScore}%`, backgroundColor: getRiskColor(s.riskScore) }} />
                      </div>
                      {s.estimatedDelay > 0 && (
                        <p className="text-xs text-red-500 flex items-center gap-1 mt-1.5">
                          <AlertTriangle className="w-3 h-3" /> +{s.estimatedDelay}h predicted delay
                        </p>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Desktop Table View */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full min-w-[820px]">
                <thead>
                  <tr className="border-b border-slate-100">
                    {[
                      { key: 'trackingId', label: 'Tracking ID' },
                      { key: 'origin', label: 'Route' },
                      { key: 'carrier', label: 'Carrier' },
                      { key: 'mode', label: 'Mode' },
                      { key: 'status', label: 'Status' },
                      { key: 'riskScore', label: 'Risk' },
                      { key: 'eta', label: 'ETA' },
                      { key: 'actions', label: '', noSort: true },
                    ].map(col => (
                      <th
                        key={col.key}
                        onClick={() => !col.noSort && toggleSort(col.key)}
                        className={`px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider ${!col.noSort ? 'cursor-pointer hover:text-slate-700 select-none' : ''}`}
                      >
                        <div className="flex items-center gap-1">
                          {col.label}
                          {!col.noSort && sortBy === col.key && (
                            sortDir === 'asc' ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />
                          )}
                        </div>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {paginated.map((s, i) => {
                    const ModeIcon = modeIcons[s.mode] || Package;
                    return (
                      <tr
                        key={s.trackingId || i}
                        onClick={() => navigate(`/dashboard/shipments/${s.id}`)}
                        className="border-b border-slate-100 cursor-pointer hover:bg-slate-50 transition-colors"
                      >
                        <td className="px-4 py-3">
                          <span className="text-sm font-semibold text-slate-700 font-mono">{s.trackingId}</span>
                          <p className="text-xs text-slate-400">{s.product}</p>
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-1 text-sm text-slate-600">
                            <MapPin className="w-3 h-3 text-slate-400 flex-shrink-0" />
                            <span className="truncate max-w-[120px]">{s.origin?.split(',')[0]}</span>
                            <span className="text-slate-300">→</span>
                            <span className="truncate max-w-[120px]">{s.destination?.split(',')[0]}</span>
                          </div>
                        </td>
                        <td className="px-4 py-3 text-sm text-slate-600">{s.carrier}</td>
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-1.5">
                            <ModeIcon className="w-4 h-4 text-slate-400" />
                            <span className="text-sm text-slate-600 capitalize">{s.mode}</span>
                          </div>
                        </td>
                        <td className="px-4 py-3">
                          <span className={`badge ${statusColors[s.status] || 'bg-slate-100 text-slate-600'}`}>
                            {s.status?.replace(/_/g, ' ')}
                          </span>
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-2">
                            <div className="w-16 h-2 bg-slate-100 rounded-full overflow-hidden">
                              <div
                                className="h-full rounded-full transition-all"
                                style={{ width: `${s.riskScore}%`, backgroundColor: getRiskColor(s.riskScore) }}
                              />
                            </div>
                            <span className="text-sm font-semibold" style={{ color: getRiskColor(s.riskScore) }}>
                              {s.riskScore}%
                            </span>
                          </div>
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-1 text-sm text-slate-500">
                            <Clock className="w-3 h-3" />
                            {s.eta ? s.eta.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) : 'N/A'}
                          </div>
                          {s.estimatedDelay > 0 && (
                            <p className="text-xs text-red-500 flex items-center gap-0.5 mt-0.5">
                              <AlertTriangle className="w-3 h-3" /> +{s.estimatedDelay}h
                            </p>
                          )}
                        </td>
                        <td className="px-4 py-3">
                          <button className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-400 hover:text-brand-600 transition-colors">
                            <Eye className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </>
        )}

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 px-4 py-3 border-t border-slate-100">
            <p className="text-xs sm:text-sm text-slate-500">
              Showing {(currentPage - 1) * perPage + 1}–{Math.min(currentPage * perPage, filtered.length)} of {filtered.length}
            </p>
            <div className="flex items-center gap-1">
              <button
                onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                disabled={currentPage === 1}
                className="px-2 sm:px-3 py-1.5 text-xs sm:text-sm rounded-lg hover:bg-slate-100 disabled:opacity-40 disabled:cursor-not-allowed"
              >
                Previous
              </button>
              {Array.from({ length: Math.min(totalPages, 5) }, (_, i) => {
                let page;
                if (totalPages <= 5) page = i + 1;
                else if (currentPage <= 3) page = i + 1;
                else if (currentPage >= totalPages - 2) page = totalPages - 4 + i;
                else page = currentPage - 2 + i;
                return (
                  <button
                    key={page}
                    onClick={() => setCurrentPage(page)}
                    className={`w-8 h-8 text-sm rounded-lg ${currentPage === page ? 'bg-brand-600 text-white' : 'hover:bg-slate-100 text-slate-600'}`}
                  >
                    {page}
                  </button>
                );
              })}
              <button
                onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                disabled={currentPage === totalPages}
                className="px-2 sm:px-3 py-1.5 text-xs sm:text-sm rounded-lg hover:bg-slate-100 disabled:opacity-40 disabled:cursor-not-allowed"
              >
                Next
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
