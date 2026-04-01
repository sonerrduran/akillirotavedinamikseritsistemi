import { AlertTriangle } from 'lucide-react';
import { NodeTraffic, EDİRNE_NODES } from '../types';

interface AlertPanelProps {
  predictions: NodeTraffic[];
}

export default function AlertPanel({ predictions }: AlertPanelProps) {
  const highDensityNodes = predictions.filter(p => p.status === 'high');
  
  return (
    <div className="space-y-3">
      <h2 className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] mb-3">Aktif Uyarılar</h2>
      {highDensityNodes.length > 0 ? (
        highDensityNodes.map(p => {
          const nodeName = EDİRNE_NODES.find(n => n.id === p.nodeId)?.name;
          return (
            <div key={p.nodeId} className="flex items-start gap-3 p-3 bg-red-500/10 rounded-2xl border border-red-500/20">
              <AlertTriangle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
              <div>
                <p className="text-[10px] font-black text-white uppercase tracking-wider">{nodeName}</p>
                <p className="text-[10px] text-red-200/80 leading-relaxed font-medium">Kritik yoğunluk seviyesi (%{p.density})</p>
              </div>
            </div>
          );
        })
      ) : (
        <div className="flex flex-col items-center justify-center py-6 gap-3">
          <div className="w-10 h-10 rounded-full bg-emerald-500/10 flex items-center justify-center">
            <AlertTriangle className="w-5 h-5 text-emerald-500 opacity-20" />
          </div>
          <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest text-center">Şu an aktif uyarı bulunmuyor.</p>
        </div>
      )}
    </div>
  );
}
