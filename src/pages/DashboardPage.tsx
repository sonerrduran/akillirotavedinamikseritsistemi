import { motion } from 'motion/react';
import { 
  LayoutDashboard, 
  TrendingUp, 
  Activity, 
  BarChart3, 
  ArrowLeft, 
  AlertTriangle, 
  Clock, 
  Map as MapIcon,
  Users,
  ShieldCheck,
  Zap,
  Plus,
  Minus,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { NodeTraffic, EDİRNE_NODES, PredictionParams } from '../types';
import { useEffect, useState, useCallback } from 'react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  LineChart, 
  Line,
  AreaChart,
  Area
} from 'recharts';

export default function DashboardPage() {
  const [predictions, setPredictions] = useState<NodeTraffic[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeLanesOverrides, setActiveLanesOverrides] = useState<Record<string, number>>({});

  // Calculate predictions locally (no API needed for Vercel)
  const calculatePredictions = useCallback(() => {
    const hour = new Date().getHours();
    const dayOfWeek = new Date().getDay();
    const isSchoolOpen = true;
    const isRainy = false;
    const isEventDay = false;
    const isWeekendTourism = false;

    const predictions = EDİRNE_NODES.map(node => {
      const nodeId = node.id;
      let density = node.isCritical ? 45 : 30;

      const isRushHour = (hour >= 8 && hour < 10) || (hour >= 17 && hour < 19);
      if (isRushHour) {
        density += 30;
        if (isSchoolOpen && (nodeId === 'eski_istanbul' || nodeId === 'aysekadin' || nodeId === 'universite')) {
          density += 25;
        }
      }

      if (isRainy) {
        density += 15;
        if (nodeId.includes('koprusu') || nodeId === 'orduevi') {
          density += 10;
        }
      }

      if (isEventDay && dayOfWeek === 5) {
        const marketHotspots = ['orduevi', 'selimiye', 'ali_pasa', 'saraclar', 'sabuni'];
        if (marketHotspots.includes(nodeId)) {
          density += 45;
        }
      }

      if (isWeekendTourism && (dayOfWeek === 0 || dayOfWeek === 6)) {
        const tourismHotspots = ['selimiye', 'meric_koprusu', 'tunca_koprusu', 'karaagac', 'saraclar', 'ali_pasa'];
        if (tourismHotspots.includes(nodeId)) {
          density += 40;
        }
        if (nodeId === 'kapikule_yolu' || nodeId === 'pazarkule') {
          density += 25;
        }
      }

      if (isSchoolOpen && !isRushHour && hour >= 15 && hour <= 16) {
        if (nodeId === 'eski_istanbul' || nodeId === 'fatih') {
          density += 30;
        }
      }

      const laneCount = node?.isCritical ? 4 : 3;
      const currentActiveLanes = activeLanesOverrides[nodeId] !== undefined 
        ? activeLanesOverrides[nodeId] 
        : (density > 85 ? laneCount : (density > 60 ? Math.max(1, laneCount - 1) : 1));

      const recommendedLanes = Math.ceil((density / 100) * laneCount) || 1;
      if (currentActiveLanes < recommendedLanes) {
        density += (recommendedLanes - currentActiveLanes) * 15;
      } else if (currentActiveLanes > recommendedLanes) {
        density -= (currentActiveLanes - recommendedLanes) * 10;
      }

      density = Math.max(5, Math.min(Math.round(density), 100));
      
      let status: 'low' | 'medium' | 'high' = 'low';
      if (density > 70) status = 'high';
      else if (density > 40) status = 'medium';

      const riskScore = Math.min(Math.round(density * 0.8 + (isRainy ? 15 : 0) + (density > 70 ? 10 : 0)), 100);
      const activeLanes = currentActiveLanes;
        
      let trend: 'up' | 'down' | 'stable' = 'stable';
      if (isRushHour && hour < 9) trend = 'up';
      else if (isRushHour && hour > 18) trend = 'down';
      else if (density > 80) trend = 'up';
      else if (density < 30) trend = 'down';

      return { nodeId, density, status, riskScore, laneCount, activeLanes, trend };
    });

    setPredictions(predictions);
  }, [activeLanesOverrides]);

  useEffect(() => {
    setLoading(true);
    const timer = setTimeout(() => {
      calculatePredictions();
      setLoading(false);
    }, 500);
    return () => clearTimeout(timer);
  }, [calculatePredictions]);

  const handleLaneUpdate = (nodeId: string, currentLanes: number, maxLanes: number, delta: number) => {
    const newLanes = Math.max(1, Math.min(maxLanes, currentLanes + delta));
    if (newLanes === currentLanes) return;

    setActiveLanesOverrides(prev => ({
      ...prev,
      [nodeId]: newLanes
    }));
  };

  const avgDensity = Math.round(predictions.reduce((acc, p) => acc + p.density, 0) / predictions.length) || 0;
  const criticalNodes = predictions.filter(p => p.status === 'high').length;
  const avgRisk = Math.round(predictions.reduce((acc, p) => acc + p.riskScore, 0) / predictions.length) || 0;

  const chartData = predictions.map(p => ({
    name: EDİRNE_NODES.find(n => n.id === p.nodeId)?.name.split(' ')[0] || p.nodeId,
    yoğunluk: p.density,
    risk: p.riskScore
  })).sort((a, b) => b.yoğunluk - a.yoğunluk).slice(0, 15);

  if (loading) return (
    <div className="h-screen w-screen bg-[#020617] flex items-center justify-center">
      <Activity className="w-12 h-12 text-indigo-500 animate-spin" />
    </div>
  );

  return (
    <div className="min-h-screen w-full bg-[#020617] text-slate-200 p-8 font-sans selection:bg-indigo-500/30 overflow-y-auto custom-scrollbar">
      {/* Header */}
      <div className="max-w-7xl mx-auto mb-12 flex items-center justify-between">
        <div className="flex items-center gap-6">
          <Link to="/">
            <motion.button 
              whileHover={{ scale: 1.05, x: -5 }}
              whileTap={{ scale: 0.95 }}
              className="glass p-3 rounded-2xl text-slate-400 hover:text-white border-white/5"
            >
              <ArrowLeft className="w-5 h-5" />
            </motion.button>
          </Link>
          <div>
            <div className="flex items-center gap-3 mb-1">
              <LayoutDashboard className="w-6 h-6 text-indigo-400" />
              <h1 className="text-2xl font-black text-white uppercase tracking-tighter">AKILLI ROTA VE DİNAMİK ŞERİT SİSTEMİ</h1>
            </div>
            <p className="text-xs font-bold text-slate-500 uppercase tracking-[0.3em]">Edirne Şehir Geneli Canlı Analiz Paneli</p>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <div className="glass px-4 py-2 rounded-xl border-white/5 flex items-center gap-3">
            <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">Canlı Veri Akışı</span>
          </div>
          <div className="text-right">
            <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">{new Date().toLocaleDateString('tr-TR', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</p>
            <p className="text-lg font-black text-white leading-none mt-1">{new Date().toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' })}</p>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Key Metrics */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="lg:col-span-1 space-y-6"
        >
          <div className="glass p-6 rounded-[2.5rem] border-white/5 relative overflow-hidden group">
            <div className="absolute -right-4 -top-4 w-24 h-24 bg-indigo-500/10 rounded-full blur-2xl group-hover:bg-indigo-500/20 transition-all" />
            <Activity className="w-8 h-8 text-indigo-400 mb-4" />
            <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1">Şehir Yoğunluğu</p>
            <div className="flex items-baseline gap-2">
              <span className="text-5xl font-black text-white tracking-tighter">%{avgDensity}</span>
              <span className="text-xs font-bold text-emerald-400 uppercase tracking-widest">Normal</span>
            </div>
          </div>

          <div className="glass p-6 rounded-[2.5rem] border-white/5 relative overflow-hidden group">
            <div className="absolute -right-4 -top-4 w-24 h-24 bg-red-500/10 rounded-full blur-2xl group-hover:bg-red-500/20 transition-all" />
            <TrendingUp className="w-8 h-8 text-red-400 mb-4" />
            <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1">Kritik Noktalar</p>
            <div className="flex items-baseline gap-2">
              <span className="text-5xl font-black text-white tracking-tighter">{criticalNodes}</span>
              <span className="text-xs font-bold text-red-400 uppercase tracking-widest">Müdahale Gerekebilir</span>
            </div>
          </div>

          <div className="glass p-6 rounded-[2.5rem] border-white/5 relative overflow-hidden group">
            <div className="absolute -right-4 -top-4 w-24 h-24 bg-amber-500/10 rounded-full blur-2xl group-hover:bg-amber-500/20 transition-all" />
            <ShieldCheck className="w-8 h-8 text-amber-400 mb-4" />
            <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1">Genel Risk Skoru</p>
            <div className="flex items-baseline gap-2">
              <span className="text-5xl font-black text-white tracking-tighter">{avgRisk}</span>
              <span className="text-xs font-bold text-slate-500 uppercase tracking-widest">/ 100</span>
            </div>
          </div>
        </motion.div>

        {/* Main Charts */}
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.1 }}
          className="lg:col-span-3 space-y-6"
        >
          <div className="glass p-8 rounded-[3rem] border-white/5 h-[400px]">
            <div className="flex items-center justify-between mb-8">
              <div className="flex items-center gap-3">
                <BarChart3 className="w-5 h-5 text-indigo-400" />
                <h3 className="text-sm font-black text-white uppercase tracking-widest">Bölgesel Yoğunluk Dağılımı</h3>
              </div>
              <div className="flex gap-2">
                <div className="flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/20">
                  <div className="w-2 h-2 rounded-full bg-indigo-500" />
                  <span className="text-[9px] font-black text-indigo-400 uppercase">Yoğunluk</span>
                </div>
                <div className="flex items-center gap-2 px-3 py-1 rounded-full bg-red-500/10 border border-red-500/20">
                  <div className="w-2 h-2 rounded-full bg-red-500" />
                  <span className="text-[9px] font-black text-red-400 uppercase">Risk</span>
                </div>
              </div>
            </div>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#ffffff05" vertical={false} />
                <XAxis 
                  dataKey="name" 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fill: '#64748b', fontSize: 10, fontWeight: 800 }}
                  dy={10}
                />
                <YAxis hide />
                <Tooltip 
                  cursor={{ fill: '#ffffff05' }}
                  contentStyle={{ 
                    backgroundColor: '#0f172a', 
                    border: '1px solid rgba(255,255,255,0.1)',
                    borderRadius: '16px',
                    fontSize: '11px',
                    fontWeight: 'bold'
                  }}
                />
                <Bar dataKey="yoğunluk" fill="#6366f1" radius={[6, 6, 0, 0]} barSize={40} />
                <Bar dataKey="risk" fill="#f43f5e" radius={[6, 6, 0, 0]} barSize={40} />
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="glass p-6 rounded-[2.5rem] border-white/5 h-[300px]">
              <div className="flex items-center gap-3 mb-6">
                <Zap className="w-4 h-4 text-emerald-400" />
                <h3 className="text-xs font-black text-white uppercase tracking-widest">Enerji Tasarrufu & Emisyon</h3>
              </div>
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData}>
                  <defs>
                    <linearGradient id="colorEm" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#10b981" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#0f172a', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px' }}
                  />
                  <Area type="monotone" dataKey="yoğunluk" stroke="#10b981" fillOpacity={1} fill="url(#colorEm)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>

            <div className="glass p-6 rounded-[2.5rem] border-white/5 h-[300px]">
              <div className="flex items-center gap-3 mb-6">
                <Users className="w-4 h-4 text-blue-400" />
                <h3 className="text-xs font-black text-white uppercase tracking-widest">Toplu Taşıma Entegrasyonu</h3>
              </div>
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={chartData}>
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#0f172a', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px' }}
                  />
                  <Line type="monotone" dataKey="risk" stroke="#3b82f6" strokeWidth={3} dot={{ r: 4, fill: '#3b82f6' }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Detailed Table */}
      <div className="max-w-7xl mx-auto mt-6">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="glass p-8 rounded-[3rem] border-white/5"
        >
          <div className="flex items-center justify-between mb-8">
            <div className="flex items-center gap-3">
              <MapIcon className="w-5 h-5 text-indigo-400" />
              <h3 className="text-sm font-black text-white uppercase tracking-widest">Kavşak Bazlı Detaylı Analiz & Şerit Yönetimi</h3>
            </div>
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20">
                <ShieldCheck className="w-3 h-3 text-emerald-400" />
                <span className="text-[9px] font-black text-emerald-400 uppercase tracking-widest">Dinamik Şerit Kontrolü Aktif</span>
              </div>
              <button className="text-[10px] font-black text-indigo-400 uppercase tracking-widest hover:text-white transition-all">Tüm Verileri Dışa Aktar (CSV)</button>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="border-b border-white/5">
                  <th className="pb-4 text-[10px] font-black text-slate-500 uppercase tracking-widest">Bölge / Kavşak</th>
                  <th className="pb-4 text-[10px] font-black text-slate-500 uppercase tracking-widest">Durum</th>
                  <th className="pb-4 text-[10px] font-black text-slate-500 uppercase tracking-widest">Yoğunluk</th>
                  <th className="pb-4 text-[10px] font-black text-slate-500 uppercase tracking-widest">Risk Skoru</th>
                  <th className="pb-4 text-[10px] font-black text-slate-500 uppercase tracking-widest">Şerit Yönetimi</th>
                  <th className="pb-4 text-[10px] font-black text-slate-500 uppercase tracking-widest">Trend</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {predictions.map((p) => {
                  const node = EDİRNE_NODES.find(n => n.id === p.nodeId);
                  return (
                    <tr key={p.nodeId} className="group hover:bg-white/5 transition-all">
                      <td className="py-4">
                        <div className="flex flex-col">
                          <span className="text-xs font-black text-white">{node?.name}</span>
                          <span className="text-[9px] font-bold text-slate-500 uppercase tracking-widest">ID: {p.nodeId}</span>
                        </div>
                      </td>
                      <td className="py-4">
                        <span className={`text-[9px] font-black uppercase px-2 py-0.5 rounded-full ${
                          p.status === 'high' ? 'bg-red-500/20 text-red-400' : 
                          p.status === 'medium' ? 'bg-amber-500/20 text-amber-400' : 
                          'bg-emerald-500/20 text-emerald-400'
                        }`}>
                          {p.status === 'high' ? 'Kritik' : p.status === 'medium' ? 'Yoğun' : 'Akıcı'}
                        </span>
                      </td>
                      <td className="py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-16 h-1.5 bg-slate-800 rounded-full overflow-hidden">
                            <div className={`h-full ${p.density > 70 ? 'bg-red-500' : p.density > 40 ? 'bg-amber-500' : 'bg-emerald-500'}`} style={{ width: `${p.density}%` }} />
                          </div>
                          <span className="text-xs font-black text-white">%{p.density}</span>
                        </div>
                      </td>
                      <td className="py-4">
                        <span className={`text-xs font-black ${p.riskScore > 70 ? 'text-red-400' : 'text-slate-300'}`}>{p.riskScore}/100</span>
                      </td>
                      <td className="py-4">
                        <div className="flex items-center gap-3">
                          <div className="flex items-center gap-1 bg-slate-800/50 rounded-lg p-1 border border-white/5">
                            <button 
                              onClick={() => handleLaneUpdate(p.nodeId, p.activeLanes, p.laneCount, -1)}
                              className="p-1 hover:bg-white/10 rounded transition-all text-slate-400 hover:text-white disabled:opacity-30"
                              disabled={p.activeLanes <= 1}
                            >
                              <Minus className="w-3 h-3" />
                            </button>
                            <span className="text-[10px] font-black text-white w-4 text-center">{p.activeLanes}</span>
                            <button 
                              onClick={() => handleLaneUpdate(p.nodeId, p.activeLanes, p.laneCount, 1)}
                              className="p-1 hover:bg-white/10 rounded transition-all text-slate-400 hover:text-white disabled:opacity-30"
                              disabled={p.activeLanes >= p.laneCount}
                            >
                              <Plus className="w-3 h-3" />
                            </button>
                          </div>
                          <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">/ {p.laneCount} Şerit</span>
                        </div>
                      </td>
                      <td className="py-4">
                        <div className="flex items-center gap-1">
                          {p.trend === 'up' ? <TrendingUp className="w-3 h-3 text-red-400" /> : p.trend === 'down' ? <TrendingUp className="w-3 h-3 text-emerald-400 rotate-180" /> : <Clock className="w-3 h-3 text-slate-500" />}
                          <span className="text-[9px] font-black uppercase tracking-widest text-slate-500">{p.trend === 'up' ? 'Artıyor' : p.trend === 'down' ? 'Azalıyor' : 'Stabil'}</span>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
