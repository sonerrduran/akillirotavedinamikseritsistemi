import { MapContainer, TileLayer, CircleMarker, Popup, Polyline } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import { EDİRNE_NODES, NodeTraffic, RouteSuggestion } from '../types';
import { cn } from '../lib/utils';

interface MapViewProps {
  predictions: NodeTraffic[];
  selectedNode: string | null;
  onNodeSelect: (id: string) => void;
  routes?: RouteSuggestion[];
  selectedRoute?: string | null;
}

export default function MapView({ predictions, selectedNode, onNodeSelect, routes = [], selectedRoute }: MapViewProps) {
  const center: [number, number] = [41.6771, 26.5555]; // Edirne center

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'high': return '#f43f5e'; // Rose 500
      case 'medium': return '#f59e0b'; // Amber 500
      case 'low': return '#10b981'; // Emerald 500
      default: return '#64748b';
    }
  };

  return (
    <div className="h-full w-full">
      <MapContainer 
        center={center} 
        zoom={14} 
        style={{ height: '100%', width: '100%', background: '#0f172a' }}
        zoomControl={false}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>'
          url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
        />
        
        {EDİRNE_NODES.map((node) => {
          const prediction = predictions.find(p => p.nodeId === node.id);
          const color = getStatusColor(prediction?.status || 'low');
          const isSelected = selectedNode === node.id;

          return (
            <>
              {/* Animated Pulse for Critical Nodes */}
              {node.isCritical && prediction?.status === 'high' && (
                <CircleMarker
                  center={[node.lat, node.lng]}
                  pathOptions={{ 
                    color: '#f43f5e', 
                    fillColor: '#f43f5e', 
                    fillOpacity: 0.2,
                    weight: 1
                  }}
                  radius={25}
                  className="animate-pulse"
                />
              )}

              <CircleMarker
                center={[node.lat, node.lng]}
                pathOptions={{ 
                  fillColor: color, 
                  color: isSelected ? '#fff' : color,
                  weight: isSelected ? 4 : 2,
                  fillOpacity: 0.6,
                  className: 'transition-all duration-500 cursor-pointer'
                }}
                radius={isSelected ? 18 : 14}
                eventHandlers={{
                  click: () => onNodeSelect(node.id)
                }}
              >
                <Popup className="custom-popup">
                  <div className="p-2 min-w-[150px]">
                    <h3 className="font-black text-slate-900 text-xs uppercase tracking-wider mb-1">{node.name}</h3>
                    <div className="space-y-1">
                      <div className="flex justify-between text-[10px]">
                        <span className="font-bold text-slate-500 uppercase">Yoğunluk:</span>
                        <span className="font-black text-indigo-600">%{prediction?.density || 0}</span>
                      </div>
                      <div className="flex justify-between text-[10px]">
                        <span className="font-bold text-slate-500 uppercase">Risk Skoru:</span>
                        <span className="font-black text-red-600">{prediction?.riskScore || 0}/100</span>
                      </div>
                      <div className="flex justify-between text-[10px]">
                        <span className="font-bold text-slate-500 uppercase">Aktif Şerit:</span>
                        <span className="font-black text-emerald-600">{prediction?.activeLanes || 1}/{prediction?.laneCount || 3}</span>
                      </div>
                      <div className="mt-2 pt-2 border-t border-slate-100">
                        <span className={cn(
                          "text-[9px] font-black uppercase px-2 py-0.5 rounded-full",
                          prediction?.status === 'high' ? "bg-red-100 text-red-600" : 
                          prediction?.status === 'medium' ? "bg-amber-100 text-amber-600" : 
                          "bg-emerald-100 text-emerald-600"
                        )}>
                          {prediction?.status === 'high' ? 'Kritik' : prediction?.status === 'medium' ? 'Yoğun' : 'Akıcı'}
                        </span>
                      </div>
                    </div>
                  </div>
                </Popup>
              </CircleMarker>
            </>
          );
        })}

        {/* Route Suggestions - Only show selected route for clarity */}
        {routes.filter(r => r.id === selectedRoute).map((route) => (
          <Polyline
            key={route.id}
            positions={route.path}
            pathOptions={{
              color: route.riskLevel === 'high' ? '#f43f5e' : (route.riskLevel === 'medium' ? '#f59e0b' : '#10b981'),
              weight: 8,
              opacity: 1,
              lineCap: 'round',
              lineJoin: 'round'
            }}
          >
            <Popup>
              <div className="p-1">
                <p className="text-[10px] font-black uppercase text-slate-500">Akıllı Rota Önerisi</p>
                <p className="text-xs font-bold">{route.from} → {route.to}</p>
                <p className="text-[10px] text-slate-400">{route.distance} • {route.duration}</p>
              </div>
            </Popup>
          </Polyline>
        ))}
      </MapContainer>
    </div>
  );
}
