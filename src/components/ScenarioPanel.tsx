import { ChevronRight } from 'lucide-react';
import { cn } from '../lib/utils';

interface ScenarioPanelProps {
  scenarios: any[];
  activeScenario: string | null;
  applyScenario: (scenario: any) => void;
}

export default function ScenarioPanel({ scenarios, activeScenario, applyScenario }: ScenarioPanelProps) {
  return (
    <div className="space-y-2">
      <h2 className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] mb-3">Hızlı Senaryolar</h2>
      {scenarios.map((s) => (
        <button
          key={s.id}
          onClick={() => applyScenario(s)}
          className={cn(
            "w-full flex items-center justify-between p-3 rounded-xl transition-all group",
            activeScenario === s.id ? "bg-indigo-500 text-white shadow-lg shadow-indigo-500/20" : "bg-white/5 text-slate-400 hover:bg-white/10"
          )}
        >
          <div className="flex items-center gap-3">
            {s.icon && <s.icon className={cn("w-4 h-4", activeScenario === s.id ? "text-white" : "text-slate-500")} />}
            <span className="text-xs font-bold">{s.name}</span>
          </div>
          <ChevronRight className={cn("w-4 h-4 transition-transform group-hover:translate-x-1", activeScenario === s.id ? "opacity-100" : "opacity-0")} />
        </button>
      ))}
    </div>
  );
}
