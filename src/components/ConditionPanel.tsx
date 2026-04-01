import { School, CloudRain, Calendar, Wind } from 'lucide-react';
import { cn } from '../lib/utils';
import { PredictionParams } from '../types';

interface ConditionPanelProps {
  params: PredictionParams;
  setParams: (params: PredictionParams) => void;
}

export default function ConditionPanel({ params, setParams }: ConditionPanelProps) {
  const toggles = [
    { id: 'isSchoolOpen', label: 'Okul', icon: School, active: params.isSchoolOpen, color: 'indigo' },
    { id: 'isRainy', label: 'Yağış', icon: CloudRain, active: params.isRainy, color: 'blue' },
    { id: 'isEventDay', label: 'Etkinlik', icon: Calendar, active: params.isEventDay, color: 'amber' },
    { id: 'isWeekendTourism', label: 'Turizm', icon: Wind, active: params.isWeekendTourism, color: 'emerald' }
  ];

  const getItemClasses = (item: any) => {
    if (!item.active) return "bg-white/5 border-white/5 text-slate-500 hover:bg-white/10";
    
    switch (item.color) {
      case 'indigo': return "bg-indigo-500/10 border-indigo-500/50 text-indigo-400";
      case 'blue': return "bg-blue-500/10 border-blue-500/50 text-blue-400";
      case 'amber': return "bg-amber-500/10 border-amber-500/50 text-amber-400";
      case 'emerald': return "bg-emerald-500/10 border-emerald-500/50 text-emerald-400";
      default: return "bg-white/10 border-white/50 text-white";
    }
  };

  return (
    <div className="grid grid-cols-2 gap-2">
      {toggles.map((item) => (
        <button 
          key={item.id}
          onClick={() => setParams({...params, [item.id]: !params[item.id as keyof PredictionParams]})}
          className={cn(
            "flex flex-col items-center justify-center gap-2 p-4 rounded-2xl border transition-all duration-300",
            getItemClasses(item)
          )}
        >
          <item.icon className="w-5 h-5" />
          <span className="text-[10px] font-bold uppercase tracking-wider">{item.label}</span>
        </button>
      ))}
    </div>
  );
}
