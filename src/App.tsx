import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { BrowserRouter as Router, Routes, Route, useNavigate, useLocation } from 'react-router-dom';
import MapView from './components/MapView';
import NodeDetails from './components/NodeDetails';
import TopRightControls from './components/TopRightControls';
import DashboardPage from './pages/DashboardPage';
import RoutesPage from './pages/RoutesPage';
import QuickRoutePage from './pages/QuickRoutePage';
import { PredictionParams, NodeTraffic, RouteSuggestion, EDİRNE_NODES } from './types';
import { Activity, Shield, Info, CloudRain, Sun, ShoppingBag } from 'lucide-react';

function MainApp() {
  const location = useLocation();
  const navigate = useNavigate();
  
  // URL state'den seçili rotayı al
  const initialSelectedRoute = location.state?.selectedRoute || null;
  
  const [params, setParams] = useState<PredictionParams>({
    hour: new Date().getHours(),
    dayOfWeek: new Date().getDay(),
    isSchoolOpen: true,
    isRainy: false,
    isEventDay: false,
    isWeekendTourism: false
  });

  const [predictions, setPredictions] = useState<NodeTraffic[]>([]);
  const [routes, setRoutes] = useState<RouteSuggestion[]>([]);
  const [selectedNode, setSelectedNode] = useState<string | null>(null);
  const [selectedRoute, setSelectedRoute] = useState<string | null>(initialSelectedRoute);
  const [loading, setLoading] = useState(true);
  const [activeScenario, setActiveScenario] = useState<string | null>(null);

  const scenarios = [
    { 
      id: 'rainy_monday', 
      name: 'Yağmurlu Pazartesi', 
      icon: CloudRain,
      params: { hour: 8, dayOfWeek: 1, isSchoolOpen: true, isRainy: true, isEventDay: false, isWeekendTourism: false }
    },
    { 
      id: 'weekend_tourism', 
      name: 'Hafta Sonu Turizm', 
      icon: Sun,
      params: { hour: 14, dayOfWeek: 0, isSchoolOpen: false, isRainy: false, isEventDay: false, isWeekendTourism: true }
    },
    { 
      id: 'friday_market', 
      name: 'Cuma Pazarı (Ulus)', 
      icon: ShoppingBag,
      params: { hour: 11, dayOfWeek: 5, isSchoolOpen: true, isRainy: false, isEventDay: true, isWeekendTourism: false }
    }
  ];

  useEffect(() => {
    const fetchPredictions = async () => {
      setLoading(true);
      try {
        const response = await fetch('/api/predict', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(params)
        });
        const data = await response.json();
        setPredictions(data.predictions);
        setRoutes(data.routes || []);
      } catch (error) {
        console.error('Prediction error:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchPredictions();
  }, [params]);

  const applyScenario = (scenario: any) => {
    setParams(scenario.params);
    setActiveScenario(scenario.id);
  };

  return (
    <div className="h-screen w-screen bg-[#020617] font-sans text-slate-200 selection:bg-indigo-500/30 relative">
      {/* Header / Logo Overlay */}
      <div className="absolute top-8 left-8 z-50 pointer-events-none">
        <motion.div 
          initial={{ x: -20, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          className="flex items-center gap-4"
        >
          <div className="w-12 h-12 bg-indigo-600 rounded-2xl flex items-center justify-center shadow-2xl shadow-indigo-600/40 border border-indigo-400/30">
            <Activity className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-black tracking-tighter text-white uppercase leading-none">AKILLI ROTA VE DİNAMİK ŞERİT SİSTEMİ</h1>
            <p className="text-[10px] font-bold text-indigo-400 uppercase tracking-[0.3em] mt-1">AI Tahmin Sistemi</p>
          </div>
        </motion.div>
      </div>

      {/* Top Right Controls Overlay */}
      <div className="absolute top-8 right-8 z-50">
        <TopRightControls 
          params={params} 
          setParams={setParams} 
          predictions={predictions}
          activeScenario={activeScenario}
          applyScenario={applyScenario}
          scenarios={scenarios}
          routes={routes}
          selectedRoute={selectedRoute}
          onRouteSelect={setSelectedRoute}
        />
      </div>

      {/* Main Map View */}
      <div className="h-full w-full">
        <MapView 
          predictions={predictions} 
          selectedNode={selectedNode} 
          onNodeSelect={setSelectedNode}
          routes={routes}
          selectedRoute={selectedRoute}
        />
      </div>

      {/* Node Details Overlay */}
      <AnimatePresence>
        {selectedNode && (
          <motion.div
            initial={{ x: 400, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: 400, opacity: 0 }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="absolute top-32 right-8 z-40 w-80"
          >
            <NodeDetails 
              nodeId={selectedNode} 
              prediction={predictions.find(p => p.nodeId === selectedNode)}
              onClose={() => setSelectedNode(null)}
            />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Bottom Status Bar */}
      <div className="absolute bottom-8 left-8 right-8 z-50 pointer-events-none flex justify-between items-end">
        <div className="flex flex-col gap-4">
          <div className="glass px-6 py-3 rounded-2xl flex items-center gap-6 border-white/5 pointer-events-auto">
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">Sistem Aktif</span>
            </div>
            <div className="h-4 w-px bg-white/10" />
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2">
                <Shield className="w-3 h-3 text-indigo-400" />
                <span className="text-[10px] font-bold text-slate-300">Veri Güvenliği: Yüksek</span>
              </div>
              <div className="flex items-center gap-2">
                <Info className="w-3 h-3 text-indigo-400" />
                <span className="text-[10px] font-bold text-slate-300">Model: v2.4-Pro</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Loading Overlay */}
      <AnimatePresence>
        {loading && predictions.length === 0 && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 z-[100] bg-slate-950 flex flex-col items-center justify-center gap-6"
          >
            <div className="relative">
              <div className="w-20 h-20 border-4 border-indigo-500/20 rounded-full" />
              <div className="absolute top-0 left-0 w-20 h-20 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin" />
              <Activity className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-8 h-8 text-indigo-500" />
            </div>
            <div className="text-center">
              <h2 className="text-lg font-black text-white uppercase tracking-widest mb-2">Veriler İşleniyor</h2>
              <p className="text-xs font-bold text-slate-500 uppercase tracking-widest">Yapay Zeka Tahminleri Yükleniyor...</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<MainApp />} />
        <Route path="/dashboard" element={<DashboardPage />} />
        <Route path="/routes" element={<RoutesPage />} />
        <Route path="/quick-route" element={<QuickRoutePage />} />
      </Routes>
    </Router>
  );
}
