import { motion } from 'motion/react';
import { 
  ArrowLeft, 
  MapPin, 
  Navigation, 
  Search,
  Hospital,
  Building2,
  TreePine,
  GraduationCap,
  ShoppingBag,
  Landmark,
  Phone,
  LocateFixed,
  Clock,
  Car
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { EDİRNE_POIS, POILocation, getPOIIcon, getPOITypeLabel } from '../types';
import { useState, useMemo } from 'react';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import { Icon } from 'leaflet';
import { cn } from '../lib/utils';

type POIType = 'all' | 'hospital' | 'government' | 'park' | 'school' | 'mall' | 'landmark';

const categories: { id: POIType; icon: any; label: string; color: string }[] = [
  { id: 'all', icon: MapPin, label: 'Tümü', color: 'slate' },
  { id: 'hospital', icon: Hospital, label: 'Hastaneler', color: 'red' },
  { id: 'government', icon: Building2, label: 'Devlet', color: 'blue' },
  { id: 'park', icon: TreePine, label: 'Parklar', color: 'emerald' },
  { id: 'school', icon: GraduationCap, label: 'Okullar', color: 'amber' },
  { id: 'mall', icon: ShoppingBag, label: 'AVM', color: 'purple' },
  { id: 'landmark', icon: Landmark, label: 'Tarihi', color: 'orange' },
];

// Demo kullanıcı konumu (Edirne merkez)
const USER_LOCATION = { lat: 41.6771, lng: 26.5555 };

export default function QuickRoutePage() {
  const [selectedCategory, setSelectedCategory] = useState<POIType>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedPOI, setSelectedPOI] = useState<POILocation | null>(null);

  const filteredPOIs = useMemo(() => {
    return EDİRNE_POIS.filter(poi => {
      const matchesCategory = selectedCategory === 'all' || poi.type === selectedCategory;
      const matchesSearch = poi.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                           poi.address?.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesCategory && matchesSearch;
    });
  }, [selectedCategory, searchQuery]);

  // Demo: Basit mesafe hesaplama (kuş uçuşu km)
  const calculateDistance = (lat1: number, lng1: number, lat2: number, lng2: number) => {
    const R = 6371; // Dünya yarıçapı km
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLng = (lng2 - lng1) * Math.PI / 180;
    const a = Math.sin(dLat/2) * Math.sin(dLat/2) +
              Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
              Math.sin(dLng/2) * Math.sin(dLng/2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
    return Math.round(R * c * 10) / 10;
  };

  // Demo: Tahmini süre (dakika)
  const calculateDuration = (distance: number) => {
    const avgSpeed = 30; // km/saat şehir içi
    return Math.round((distance / avgSpeed) * 60);
  };

  const getRouteInfo = (poi: POILocation) => {
    const distance = calculateDistance(USER_LOCATION.lat, USER_LOCATION.lng, poi.lat, poi.lng);
    const duration = calculateDuration(distance);
    return { distance, duration };
  };

  return (
    <div className="min-h-screen w-full bg-[#020617] text-slate-200 font-sans selection:bg-indigo-500/30">
      {/* Header */}
      <div className="p-6 border-b border-white/5">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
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
                <Navigation className="w-6 h-6 text-indigo-400" />
                <h1 className="text-2xl font-black text-white uppercase tracking-tighter">HIZLI ROTA</h1>
              </div>
              <p className="text-xs font-bold text-slate-500 uppercase tracking-[0.3em]">Önemli Noktalara Hızlı Erişim</p>
            </div>
          </div>

          <div className="glass px-4 py-2 rounded-xl border-white/5 flex items-center gap-3">
            <LocateFixed className="w-4 h-4 text-emerald-400" />
            <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">Konum: Edirne Merkez (Demo)</span>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto p-6 grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Sol Panel - Filtreler ve Liste */}
        <div className="lg:col-span-1 space-y-6">
          {/* Arama */}
          <div className="glass p-4 rounded-2xl border-white/5">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
              <input
                type="text"
                placeholder="Ara..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-slate-800/50 border border-white/10 rounded-xl pl-10 pr-4 py-3 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-indigo-500/50"
              />
            </div>
          </div>

          {/* Kategori Filtreleri */}
          <div className="glass p-4 rounded-2xl border-white/5">
            <h3 className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-4">Kategoriler</h3>
            <div className="grid grid-cols-2 gap-2">
              {categories.map(cat => (
                <button
                  key={cat.id}
                  onClick={() => setSelectedCategory(cat.id)}
                  className={cn(
                    "flex items-center gap-2 p-3 rounded-xl transition-all text-left",
                    selectedCategory === cat.id
                      ? `bg-${cat.color}-500/20 border border-${cat.color}-500/30 text-${cat.color}-400`
                      : "bg-slate-800/30 border border-white/5 text-slate-400 hover:bg-slate-800/50"
                  )}
                >
                  <cat.icon className="w-4 h-4" />
                  <span className="text-[10px] font-bold uppercase">{cat.label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Yer Listesi */}
          <div className="glass p-4 rounded-2xl border-white/5 max-h-[500px] overflow-y-auto custom-scrollbar">
            <h3 className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-4">
              {filteredPOIs.length} Yer Bulundu
            </h3>
            <div className="space-y-3">
              {filteredPOIs.map(poi => {
                const { distance, duration } = getRouteInfo(poi);
                return (
                  <motion.div
                    key={poi.id}
                    onClick={() => setSelectedPOI(poi)}
                    whileHover={{ scale: 1.02 }}
                    className={cn(
                      "p-3 rounded-xl border cursor-pointer transition-all",
                      selectedPOI?.id === poi.id
                        ? "bg-indigo-500/10 border-indigo-500/30"
                        : "bg-slate-800/30 border-white/5 hover:border-white/10"
                    )}
                  >
                    <div className="flex items-start gap-3">
                      <span className="text-xl">{getPOIIcon(poi.type)}</span>
                      <div className="flex-1 min-w-0">
                        <h4 className="text-xs font-bold text-white truncate">{poi.name}</h4>
                        <p className="text-[10px] text-slate-500 truncate">{poi.address}</p>
                        <div className="flex items-center gap-3 mt-2">
                          <span className="text-[10px] font-black text-emerald-400">{distance} km</span>
                          <span className="text-[10px] text-slate-600">•</span>
                          <span className="text-[10px] font-bold text-slate-400 flex items-center gap-1">
                            <Car className="w-3 h-3" /> {duration} dk
                          </span>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Sağ Panel - Harita ve Detaylar */}
        <div className="lg:col-span-2 space-y-6">
          {/* Harita */}
          <div className="glass p-4 rounded-2xl border-white/5 h-[400px]">
            <MapContainer
              center={[USER_LOCATION.lat, USER_LOCATION.lng]}
              zoom={14}
              style={{ height: '100%', width: '100%', borderRadius: '16px' }}
              zoomControl={false}
            >
              <TileLayer
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>'
                url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
              />
              
              {/* Kullanıcı Konumu */}
              <Marker
                position={[USER_LOCATION.lat, USER_LOCATION.lng]}
                icon={new Icon({
                  iconUrl: 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSIjMTBiOTgxIiBzdHJva2Utd2lkdGg9IjIiPjxjaXJjbGUgY3g9IjEyIiBjeT0iMTIiIHI9IjEwIi8+PGNpcmNsZSBjeD0iMTIiIGN5PSIxMiIgcj0iNCIgZmlsbD0iIzEwYjk4MSIvPjwvc3ZnPg==',
                  iconSize: [24, 24],
                  iconAnchor: [12, 12]
                })}
              >
                <Popup>
                  <div className="p-2">
                    <p className="text-xs font-bold text-slate-900">Konumunuz</p>
                    <p className="text-[10px] text-slate-500">Edirne Merkez (Demo)</p>
                  </div>
                </Popup>
              </Marker>

              {/* POI Markerlari */}
              {filteredPOIs.map(poi => {
                const color = poi.type === 'hospital' ? '#f43f5e' : 
                             poi.type === 'government' ? '#3b82f6' : 
                             poi.type === 'park' ? '#10b981' : 
                             poi.type === 'school' ? '#f59e0b' : 
                             poi.type === 'mall' ? '#a855f7' : '#f97316';
                const svgString = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="${color}" stroke="white" stroke-width="2"><path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z"/></svg>`);
                return (
                  <Marker
                    key={poi.id}
                    position={[poi.lat, poi.lng]}
                    eventHandlers={{
                      click: () => setSelectedPOI(poi)
                    }}
                    icon={new Icon({
                      iconUrl: svgString,
                      iconSize: [28, 28],
                      iconAnchor: [14, 28]
                    })}
                  >
                    <Popup>
                      <div className="p-2 min-w-[150px]">
                        <div className="flex items-center gap-2 mb-2">
                          <span className="text-lg">{getPOIIcon(poi.type)}</span>
                          <div>
                            <p className="text-xs font-bold text-slate-900">{poi.name}</p>
                            <p className="text-[9px] text-slate-500">{getPOITypeLabel(poi.type)}</p>
                          </div>
                        </div>
                        {poi.phone && (
                          <p className="text-[10px] text-slate-600 flex items-center gap-1">
                            <Phone className="w-3 h-3" /> {poi.phone}
                          </p>
                        )}
                      </div>
                    </Popup>
                  </Marker>
                );
              })}
            </MapContainer>
          </div>

          {/* Seçili Yer Detayları */}
          {selectedPOI && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="glass p-6 rounded-2xl border-white/5"
            >
              <div className="flex items-start justify-between">
                <div className="flex items-start gap-4">
                  <div className="w-14 h-14 bg-indigo-500/20 rounded-2xl flex items-center justify-center text-2xl">
                    {getPOIIcon(selectedPOI.type)}
                  </div>
                  <div>
                    <h2 className="text-xl font-black text-white uppercase tracking-tight">{selectedPOI.name}</h2>
                    <p className="text-xs font-bold text-indigo-400 uppercase tracking-widest">{getPOITypeLabel(selectedPOI.type)}</p>
                    <p className="text-sm text-slate-400 mt-2">{selectedPOI.address}</p>
                    {selectedPOI.phone && (
                      <p className="text-sm text-slate-400 flex items-center gap-2 mt-1">
                        <Phone className="w-4 h-4 text-slate-500" /> {selectedPOI.phone}
                      </p>
                    )}
                  </div>
                </div>
                
                <div className="text-right">
                  <div className="glass px-4 py-3 rounded-xl border-white/5">
                    <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1">Tahmini</p>
                    <div className="flex items-center gap-4">
                      <div className="flex items-center gap-2">
                        <Navigation className="w-4 h-4 text-emerald-400" />
                        <span className="text-lg font-black text-white">{getRouteInfo(selectedPOI).distance} km</span>
                      </div>
                      <div className="w-px h-8 bg-white/10" />
                      <div className="flex items-center gap-2">
                        <Clock className="w-4 h-4 text-amber-400" />
                        <span className="text-lg font-black text-white">{getRouteInfo(selectedPOI).duration} dk</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Demo Yol Tarifi Butonu */}
              <div className="mt-6 pt-6 border-t border-white/5">
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  className="w-full py-4 bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-black uppercase tracking-widest rounded-xl transition-all flex items-center justify-center gap-3"
                  onClick={() => {
                    const info = getRouteInfo(selectedPOI);
                    alert('Demo: ' + selectedPOI.name + ' rotasi baslatildi! Mesafe: ' + info.distance + ' km, Sure: ' + info.duration + ' dk');
                  }}
                >
                  <Navigation className="w-5 h-5" />
                  Yol Tarifi Al (Demo)
                </motion.button>
                <p className="text-[10px] text-slate-500 text-center mt-3">
                  Demo: Gercek navigasyon icin Google Maps kullanabilirsiniz.
                </p>
              </div>
            </motion.div>
          )}

          {!selectedPOI && (
            <div className="glass p-8 rounded-2xl border-white/5 text-center">
              <MapPin className="w-12 h-12 text-slate-700 mx-auto mb-4" />
              <p className="text-slate-500 font-bold uppercase tracking-widest">Yol tarifi almak icin listeden bir yer secin</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
