import { PredictionParams } from '../types';

interface TimePanelProps {
  params: PredictionParams;
  setParams: (params: PredictionParams) => void;
}

export default function TimePanel({ params, setParams }: TimePanelProps) {
  return (
    <div className="space-y-4">
      <div className="flex justify-between items-end">
        <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Zaman Çizelgesi</span>
        <span className="text-2xl font-black text-white tabular-nums">{params.hour}:00</span>
      </div>
      <div className="relative h-6 flex items-center">
        <input 
          type="range" 
          min="0" 
          max="23" 
          value={params.hour}
          onChange={(e) => setParams({...params, hour: parseInt(e.target.value)})}
          className="w-full h-1 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-indigo-500"
        />
      </div>
    </div>
  );
}
