import { motion, AnimatePresence } from 'motion/react';
import { 
  Clock, 
  Map as MapIcon, 
  AlertTriangle, 
  Settings2,
  X,
  LayoutDashboard,
  Navigation,
  MapPin,
  LocateFixed
} from 'lucide-react';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { cn } from '../lib/utils';
import { PredictionParams, NodeTraffic, RouteSuggestion } from '../types';
import TimePanel from './TimePanel';
import ConditionPanel from './ConditionPanel';
import ScenarioPanel from './ScenarioPanel';
import AlertPanel from './AlertPanel';

interface TopRightControlsProps {
  params: PredictionParams;
  setParams: (params: PredictionParams) => void;
  predictions: NodeTraffic[];
  activeScenario: string | null;
  applyScenario: (scenario: any) => void;
  scenarios: any[];
  routes?: RouteSuggestion[];
  selectedRoute?: string | null;
  onRouteSelect?: (routeId: string | null) => void;
}

type PanelType = 'time' | 'conditions' | 'scenarios' | 'alerts' | 'routes' | null;

export default function TopRightControls({
  params,
  setParams,
  predictions,
  activeScenario,
  applyScenario,
  scenarios,
  routes = [],
  selectedRoute,
  onRouteSelect
}: TopRightControlsProps) {
  const [activePanel, setActivePanel] = useState<PanelType>(null);
  const navigate = useNavigate();

  const togglePanel = (panel: PanelType) => {
    setActivePanel(activePanel === panel ? null : panel);
  };

  const controls = [
    { id: 'dashboard' as const, icon: LayoutDashboard, label: 'Belediye Dashboard', color: 'purple', action: () => navigate('/dashboard') },
    { id: 'quick_route' as const, icon: MapPin, label: 'Hizli Rota', color: 'cyan', action: () => navigate('/quick-route') },
    { id: 'smart_routes' as const, icon: Navigation, label: 'Akıllı Rota Sayfasi', color: 'amber', action: () => navigate('/routes') },
    { id: 'time' as const, icon: Clock, label: 'Zaman Cizelgesi', color: 'indigo' },
    { id: 'conditions' as const, icon: Settings2, label: 'Trafik Kosullari', color: 'blue' },
    { id: 'scenarios' as const, icon: MapIcon, label: 'Trafik Senaryolari', color: 'emerald' },
    { id: 'routes' as const, icon: Navigation, label: 'Akıllı Rota Onerileri', color: 'amber', badge: routes.length },
    { id: 'alerts' as const, icon: AlertTriangle, label: 'Kritik Uyarilar', color: 'red', badge: predictions.filter(p => p.status === 'high').length },
  ];

  const getControlClasses = (control: any) => {
    const isActive = activePanel === control.id;
    if (!isActive) {
      if (control.id === 'smart_routes') return "bg-amber-500/10 border-amber-500/30 text-amber-400 hover:bg-amber-500/20";
      return "hover:bg-white/5 text-slate-400";
    }
    
    switch (control.color) {
      case 'purple': return "bg-purple-500/20 border-purple-500/50 text-purple-400";
      case 'indigo': return "bg-indigo-500/20 border-indigo-500/50 text-indigo-400";
      case 'blue': return "bg-blue-500/20 border-blue-500/50 text-blue-400";
      case 'emerald': return "bg-emerald-500/20 border-emerald-500/50 text-emerald-400";
      case 'amber': return "bg-amber-500/20 border-amber-500/50 text-amber-400";
      case 'red': return "bg-red-500/20 border-red-500/50 text-red-400";
      default: return "bg-white/20 border-white/50 text-white";
    }
  };

  return (
    <div className="flex flex-col items-end gap-4 pointer-events-auto">
      <div className="flex items-center gap-2">
        {controls.map((control) => (
          <div key={control.id} className="relative">
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => control.action ? control.action() : togglePanel(control.id as PanelType)}
              className={cn(
                "glass p-3 rounded-2xl transition-all duration-300 relative",
                getControlClasses(control)
              )}
              title={control.label}
            >
              <control.icon className="w-5 h-5" />
              {control.badge ? (
                <span className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 text-white text-[8px] font-black rounded-full flex items-center justify-center shadow-lg shadow-red-500/40">
                  {control.badge}
                </span>
              ) : null}
            </motion.button>
          </div>
        ))}
      </div>

      <AnimatePresence mode="wait">
        {activePanel && (
          <motion.div
            key={activePanel}
            initial={{ opacity: 0, y: -10, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.95 }}
            className="glass w-80 p-6 rounded-[2rem] shadow-2xl shadow-black/40 border-white/10 relative max-h-[80vh] overflow-y-auto custom-scrollbar"
          >
            <button 
              onClick={() => setActivePanel(null)}
              className="absolute top-4 right-4 p-1.5 text-slate-500 hover:text-white hover:bg-white/5 rounded-lg transition-all"
            >
              <X className="w-4 h-4" />
            </button>

            {activePanel === 'time' && <TimePanel params={params} setParams={setParams} />}
            {activePanel === 'conditions' && <ConditionPanel params={params} setParams={setParams} />}
            {activePanel === 'scenarios' && (
              <ScenarioPanel 
                scenarios={scenarios} 
                activeScenario={activeScenario} 
                applyScenario={applyScenario} 
              />
            )}
            {activePanel === 'alerts' && <AlertPanel predictions={predictions} />}
            {activePanel === 'routes' && (
              <div className="space-y-4">
                <h2 className="text-xs font-black text-white uppercase tracking-[0.2em] mb-4">Akıllı Rota Önerileri</h2>
                <div className="space-y-2">
                  {routes.map(route => (
                    <div 
                      key={route.id} 
                      onClick={() => onRouteSelect?.(selectedRoute === route.id ? null : route.id)}
                      className={cn(
                        "glass p-3 rounded-xl border-white/5 hover:bg-white/5 transition-all cursor-pointer group",
                        selectedRoute === route.id && "bg-indigo-500/10 border-indigo-500/30"
                      )}
                    >
                      <div className="flex items-center justify-between mb-1">
                        <span className={cn(
                          "text-[10px] font-black uppercase tracking-wider transition-colors",
                          selectedRoute === route.id ? "text-indigo-400" : "text-white"
                        )}>
                          {route.from} → {route.to}
                        </span>
                        <span className={`text-[8px] font-black uppercase px-2 py-0.5 rounded-full ${
                          route.riskLevel === 'low' ? 'bg-emerald-500/20 text-emerald-400' : 
                          route.riskLevel === 'medium' ? 'bg-amber-500/20 text-amber-400' : 
                          'bg-red-500/20 text-red-400'
                        }`}>
                          {route.riskLevel === 'low' ? 'Düşük Risk' : route.riskLevel === 'medium' ? 'Orta Risk' : 'Yüksek Risk'}
                        </span>
                      </div>
                      <div className="flex items-center gap-3 text-[9px] text-slate-500 font-bold">
                        <span>{route.distance}</span>
                        <span>•</span>
                        <span>{route.duration}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
