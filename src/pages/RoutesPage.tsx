import { motion } from 'motion/react';
import { 
  ArrowLeft, 
  Navigation, 
  Clock, 
  MapPin, 
  Shield, 
  AlertTriangle,
  ChevronRight,
  Info
} from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { RouteSuggestion } from '../types';
import { useEffect, useState } from 'react';
import { cn } from '../lib/utils';

export default function RoutesPage() {
  const navigate = useNavigate();
  const [routes, setRoutes] = useState<RouteSuggestion[]>([]);
  const [loading, setLoading] = useState(true);

  const handleShowOnMap = (routeId: string) => {
    navigate('/', { state: { selectedRoute: routeId } });
  };

  useEffect(() => {
    // Local data - no API call needed for Vercel
    const localRoutes: RouteSuggestion[] = [
      { id: 'route_1', from: 'Orduevi', to: 'Erasta', path: [[41.6771, 26.5555], [41.6725, 26.5685], [41.6620, 26.5750]], distance: '2.4 km', duration: '8 dk', riskLevel: 'low' },
      { id: 'route_2', from: 'Selimiye', to: 'Universite', path: [[41.6785, 26.5595], [41.6725, 26.5685], [41.6650, 26.5850], [41.6450, 26.6250]], distance: '5.1 km', duration: '12 dk', riskLevel: 'medium' },
      { id: 'route_3', from: 'Kiyik', to: 'Tunca Koprusu', path: [[41.6820, 26.5650], [41.6785, 26.5595], [41.6771, 26.5555], [41.6700, 26.5500]], distance: '1.8 km', duration: '5 dk', riskLevel: 'low' },
      { id: 'route_4', from: 'Kapikule Yolu', to: 'Orduevi', path: [[41.7150, 26.4950], [41.6950, 26.5250], [41.6771, 26.5555]], distance: '6.2 km', duration: '15 dk', riskLevel: 'low' },
      { id: 'route_5', from: 'Karaagac', to: 'Valilik', path: [[41.6520, 26.5350], [41.6580, 26.5480], [41.6680, 26.5450], [41.6755, 26.5530]], distance: '3.2 km', duration: '10 dk', riskLevel: 'low' },
      { id: 'route_6', from: 'Otogar', to: 'Belediye', path: [[41.6420, 26.6150], [41.6450, 26.6250], [41.6650, 26.5850], [41.6770, 26.5540]], distance: '7.5 km', duration: '18 dk', riskLevel: 'medium' }
    ];
    
    setRoutes(localRoutes);
    setLoading(false);
  }, []);

  if (loading) return (
    <div className="h-screen w-screen bg-[#020617] flex items-center justify-center">
      <Navigation className="w-12 h-12 text-indigo-500 animate-spin" />
    </div>
  );

  return (
    <div className="min-h-screen w-full bg-[#020617] text-slate-200 p-8 font-sans selection:bg-indigo-500/30 overflow-y-auto custom-scrollbar">
      {/* Header */}
      <div className="max-w-5xl mx-auto mb-12 flex items-center justify-between">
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
              <Navigation className="w-6 h-6 text-amber-400" />
              <h1 className="text-2xl font-black text-white uppercase tracking-tighter">Akıllı Rota Planlama Merkezi</h1>
            </div>
            <p className="text-xs font-bold text-slate-500 uppercase tracking-[0.3em]">Yapay Zeka Destekli Dinamik Güzergah Önerileri</p>
          </div>
        </div>

        <div className="glass px-6 py-3 rounded-2xl border-white/5 flex items-center gap-4">
          <Shield className="w-4 h-4 text-indigo-400" />
          <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">Güvenli Rota Algoritması v4.0</span>
        </div>
      </div>

      <div className="max-w-5xl mx-auto space-y-8">
        {/* Info Card */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass p-6 rounded-[2rem] border-indigo-500/20 bg-indigo-500/5 flex items-start gap-4"
        >
          <div className="w-10 h-10 bg-indigo-500/20 rounded-xl flex items-center justify-center shrink-0">
            <Info className="w-5 h-5 text-indigo-400" />
          </div>
          <div>
            <h3 className="text-sm font-black text-white uppercase tracking-widest mb-1">Nasıl Çalışır?</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Sistemimiz; anlık trafik yoğunluğu, hava durumu, okul saatleri ve şehirdeki etkinlikleri analiz ederek size en düşük riskli ve en hızlı alternatif güzergahları sunar. Kesik çizgilerle belirtilen rotalar, ana yollardaki tıkanıklığı önlemek için önerilen akıllı bypass yollarıdır.
            </p>
          </div>
        </motion.div>

        {/* Routes List */}
        <div className="grid grid-cols-1 gap-4">
          {routes.map((route, index) => (
            <motion.div
              key={route.id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.1 }}
              className="glass p-6 rounded-[2.5rem] border-white/5 hover:border-indigo-500/30 transition-all group relative overflow-hidden"
            >
              <div className="absolute -right-8 -top-8 w-32 h-32 bg-indigo-500/5 rounded-full blur-3xl group-hover:bg-indigo-500/10 transition-all" />
              
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 relative z-10">
                <div className="flex items-center gap-6">
                  <div className={cn(
                    "w-14 h-14 rounded-2xl flex items-center justify-center shrink-0 shadow-xl",
                    route.riskLevel === 'low' ? "bg-emerald-500/20 text-emerald-400 shadow-emerald-500/10" : 
                    route.riskLevel === 'medium' ? "bg-amber-500/20 text-amber-400 shadow-amber-500/10" : 
                    "bg-red-500/20 text-red-400 shadow-red-500/10"
                  )}>
                    <Navigation className="w-7 h-7" />
                  </div>
                  
                  <div>
                    <div className="flex items-center gap-3 mb-2">
                      <h3 className="text-lg font-black text-white uppercase tracking-tight">{route.from}</h3>
                      <ChevronRight className="w-4 h-4 text-slate-600" />
                      <h3 className="text-lg font-black text-white uppercase tracking-tight">{route.to}</h3>
                    </div>
                    <div className="flex items-center gap-4">
                      <div className="flex items-center gap-1.5">
                        <MapPin className="w-3 h-3 text-slate-500" />
                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{route.distance}</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <Clock className="w-3 h-3 text-slate-500" />
                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{route.duration}</span>
                      </div>
                      <div className={cn(
                        "flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[8px] font-black uppercase tracking-widest",
                        route.riskLevel === 'low' ? "bg-emerald-500/10 text-emerald-400" : 
                        route.riskLevel === 'medium' ? "bg-amber-500/10 text-amber-400" : 
                        "bg-red-500/10 text-red-400"
                      )}>
                        {route.riskLevel === 'low' ? 'Düşük Risk' : route.riskLevel === 'medium' ? 'Orta Risk' : 'Yüksek Risk'}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <motion.button
                    onClick={() => handleShowOnMap(route.id)}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    className="w-full md:w-auto px-8 py-3 bg-indigo-600 hover:bg-indigo-500 text-white text-[10px] font-black uppercase tracking-widest rounded-xl transition-all shadow-lg shadow-indigo-600/20"
                  >
                    Haritada Göster
                  </motion.button>
                  {route.riskLevel === 'high' && (
                    <div className="p-3 bg-red-500/10 rounded-xl border border-red-500/20" title="Yüksek Yoğunluk Uyarısı">
                      <AlertTriangle className="w-4 h-4 text-red-400" />
                    </div>
                  )}
                </div>
              </div>
            </motion.div>
          ))}
        </div>

        {routes.length === 0 && (
          <div className="text-center py-20">
            <Navigation className="w-12 h-12 text-slate-800 mx-auto mb-4" />
            <p className="text-slate-500 font-bold uppercase tracking-widest">Şu an için önerilen alternatif rota bulunmamaktadır.</p>
          </div>
        )}
      </div>
    </div>
  );
}
