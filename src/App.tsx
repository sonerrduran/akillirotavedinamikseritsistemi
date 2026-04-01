import { useState, useEffect, useCallback } from 'react';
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

  // In-memory store for manual lane overrides
  const [activeLanesOverrides, setActiveLanesOverrides] = useState<Record<string, number>>({});

  // Calculate predictions locally (no API needed for Vercel)
  const calculatePredictions = useCallback((params: PredictionParams): { predictions: NodeTraffic[], routes: RouteSuggestion[] } => {
    const { hour, dayOfWeek, isSchoolOpen, isRainy, isEventDay, isWeekendTourism } = params;

    const predictions = EDİRNE_NODES.map(node => {
      const nodeId = node.id;
      let density = node.isCritical ? 45 : 30;

      // 1. Time Factor (Rush Hours: 08:00-09:30 and 17:00-19:00)
      const isRushHour = (hour >= 8 && hour < 10) || (hour >= 17 && hour < 19);
      if (isRushHour) {
        density += 30;
        if (isSchoolOpen && (nodeId === 'eski_istanbul' || nodeId === 'aysekadin' || nodeId === 'universite')) {
          density += 25;
        }
      }

      // 2. Weather Factor (Rainy)
      if (isRainy) {
        density += 15;
        if (nodeId.includes('koprusu') || nodeId === 'orduevi') {
          density += 10;
        }
      }

      // 3. Event Factor (Friday Market / Ulus)
      if (isEventDay && dayOfWeek === 5) {
        const marketHotspots = ['orduevi', 'selimiye', 'ali_pasa', 'saraclar', 'sabuni'];
        if (marketHotspots.includes(nodeId)) {
          density += 45;
        }
      }

      // 4. Weekend Tourism Factor
      if (isWeekendTourism && (dayOfWeek === 0 || dayOfWeek === 6)) {
        const tourismHotspots = ['selimiye', 'meric_koprusu', 'tunca_koprusu', 'karaagac', 'saraclar', 'ali_pasa'];
        if (tourismHotspots.includes(nodeId)) {
          density += 40;
        }
        if (nodeId === 'kapikule_yolu' || nodeId === 'pazarkule') {
          density += 25;
        }
      }

      // 5. School Factor (Mid-day school traffic)
      if (isSchoolOpen && !isRushHour && hour >= 15 && hour <= 16) {
        if (nodeId === 'eski_istanbul' || nodeId === 'fatih') {
          density += 30;
        }
      }

      // 6. Lane Management Factor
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

    const routes: RouteSuggestion[] = [
      { id: 'route_1', from: 'Orduevi', to: 'Erasta', path: [[41.6771, 26.5555], [41.6725, 26.5685], [41.6620, 26.5750]], distance: '2.4 km', duration: '8 dk', riskLevel: 'low' },
      { id: 'route_2', from: 'Selimiye', to: 'Universite', path: [[41.6785, 26.5595], [41.6725, 26.5685], [41.6650, 26.5850], [41.6450, 26.6250]], distance: '5.1 km', duration: '12 dk', riskLevel: 'medium' },
      { id: 'route_3', from: 'Kiyik', to: 'Tunca Koprusu', path: [[41.6820, 26.5650], [41.6785, 26.5595], [41.6771, 26.5555], [41.6700, 26.5500]], distance: '1.8 km', duration: '5 dk', riskLevel: 'low' },
      { id: 'route_4', from: 'Kapikule Yolu', to: 'Orduevi', path: [[41.7150, 26.4950], [41.6950, 26.5250], [41.6771, 26.5555]], distance: '6.2 km', duration: '15 dk', riskLevel: isWeekendTourism ? 'medium' : 'low' },
      { id: 'route_5', from: 'Karaagac', to: 'Valilik', path: [[41.6520, 26.5350], [41.6580, 26.5480], [41.6680, 26.5450], [41.6755, 26.5530]], distance: '3.2 km', duration: '10 dk', riskLevel: 'low' },
      { id: 'route_6', from: 'Otogar', to: 'Belediye', path: [[41.6420, 26.6150], [41.6450, 26.6250], [41.6650, 26.5850], [41.6770, 26.5540]], distance: '7.5 km', duration: '18 dk', riskLevel: 'medium' }
    ];

    return { predictions, routes };
  }, [activeLanesOverrides]);

  useEffect(() => {
    setLoading(true);
    // Simulate async calculation
    const timer = setTimeout(() => {
      const result = calculatePredictions(params);
      setPredictions(result.predictions);
      setRoutes(result.routes);
      setLoading(false);
    }, 500);

    return () => clearTimeout(timer);
  }, [params, calculatePredictions]);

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
