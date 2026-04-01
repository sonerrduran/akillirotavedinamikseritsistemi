import { motion } from 'motion/react';
import { Activity, X, AlertTriangle, TrendingUp, TrendingDown, Minus, Layers } from 'lucide-react';
import { cn } from '../lib/utils';
import { NodeTraffic, EDİRNE_NODES } from '../types';

interface NodeDetailsProps {
  nodeId: string;
  prediction?: NodeTraffic;
  onClose: () => void;
}

export default function NodeDetails({ 
  nodeId, 
  prediction, 
  onClose 
}: NodeDetailsProps) {
  const nodeData = EDİRNE_NODES.find(n => n.id === nodeId);

  if (!nodeData) return null;

  return (
    <motion.div
      initial={{ opacity: 0, x: 20, scale: 0.95 }}
      animate={{ opacity: 1, x: 0, scale: 1 }}
      exit={{ opacity: 0, x: 20, scale: 0.95 }}
      className="glass p-6 rounded-[2rem] pointer-events-auto border-white/10 bg-slate-900/40 w-80 shadow-2xl shadow-black/40 max-h-[80vh] overflow-y-auto custom-scrollbar"
    >
      <div className="flex items-start justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-xl bg-indigo-500/20 flex items-center justify-center border border-indigo-500/30">
            <Activity className="w-4 h-4 text-indigo-400" />
          </div>
          <div>
            <h3 className="text-xs font-black text-white uppercase tracking-wider leading-none">{nodeData.name}</h3>
            <p className="text-[9px] font-bold text-slate-500 uppercase tracking-widest mt-1">Kavşak Analizi</p>
          </div>
        </div>
        <button onClick={onClose} className="p-1.5 text-slate-500 hover:text-white hover:bg-white/5 rounded-lg transition-all">
          <X className="w-4 h-4" />
        </button>
      </div>
      
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div className="flex items-baseline gap-2">
            <span className="text-5xl font-black text-white tracking-tighter">%{prediction?.density || 0}</span>
            <span className="text-[10px] font-black text-indigo-400 uppercase tracking-widest">Yoğunluk</span>
          </div>
          <div className="flex flex-col items-end">
            {prediction?.trend === 'up' && <TrendingUp className="w-5 h-5 text-red-400" />}
            {prediction?.trend === 'down' && <TrendingDown className="w-5 h-5 text-emerald-400" />}
            {prediction?.trend === 'stable' && <Minus className="w-5 h-5 text-slate-400" />}
            <span className="text-[8px] font-black text-slate-500 uppercase tracking-widest mt-1">Trend</span>
          </div>
        </div>
        
        <div className="grid grid-cols-2 gap-3">
          <div className="glass p-3 rounded-2xl border-white/5">
            <div className="flex items-center gap-2 mb-1">
              <AlertTriangle className="w-3 h-3 text-red-400" />
              <span className="text-[8px] font-black text-slate-500 uppercase tracking-widest">Risk Skoru</span>
            </div>
            <div className="text-lg font-black text-white">{prediction?.riskScore || 0}/100</div>
          </div>
          <div className="glass p-3 rounded-2xl border-white/5">
            <div className="flex items-center gap-2 mb-1">
              <Layers className="w-3 h-3 text-emerald-400" />
              <span className="text-[8px] font-black text-slate-500 uppercase tracking-widest">Aktif Şerit</span>
            </div>
            <div className="text-lg font-black text-white">{prediction?.activeLanes || 1}/{prediction?.laneCount || 3}</div>
          </div>
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-[9px] font-black text-slate-500 uppercase tracking-widest">Akış Durumu</span>
            <span className={cn(
              "px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-[0.2em]",
              prediction?.status === 'high' ? "bg-red-500/20 text-red-400 border border-red-500/30" : 
              prediction?.status === 'medium' ? "bg-amber-500/20 text-amber-400 border border-amber-500/30" : 
              "bg-emerald-500/20 text-emerald-400 border border-emerald-500/30"
            )}>
              {prediction?.status === 'high' ? 'Kritik' : prediction?.status === 'medium' ? 'Yoğun' : 'Akıcı'}
            </span>
          </div>
          <div className="h-1.5 w-full bg-slate-800 rounded-full overflow-hidden">
            <motion.div 
              initial={{ width: 0 }}
              animate={{ width: `${prediction?.density || 0}%` }}
              className={cn(
                "h-full transition-all duration-500",
                prediction?.status === 'high' ? "bg-red-500" : 
                prediction?.status === 'medium' ? "bg-amber-500" : 
                "bg-emerald-500"
              )}
            />
          </div>
        </div>

        {prediction?.status === 'high' && (
          <motion.div 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex items-start gap-3 p-4 bg-red-500/10 rounded-2xl border border-red-500/20"
          >
            <AlertTriangle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
            <div>
              <p className="text-[10px] text-red-200 font-black uppercase tracking-widest mb-1">Kritik Uyarı</p>
              <p className="text-[10px] text-red-200/60 leading-relaxed font-bold">
                Bölgede aşırı yoğunluk tespit edildi. Dinamik şerit yönetimi aktif. Alternatif rotaları değerlendirin.
              </p>
            </div>
          </motion.div>
        )}
      </div>
    </motion.div>
  );
}
