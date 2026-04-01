import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { EDİRNE_NODES } from "./src/types.ts";

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());
  
  // In-memory store for manual lane overrides
  const activeLanesOverrides: Record<string, number> = {};

  // Traffic Prediction API (Mock AI Logic)
  app.post("/api/predict", (req, res) => {
    const { hour, dayOfWeek, isSchoolOpen, isRainy, isEventDay, isWeekendTourism } = req.body;

    // Heuristic logic mimicking a Random Forest model
    const predictions = EDİRNE_NODES.map(node => {
      const nodeId = node.id;
      let density = node.isCritical ? 45 : 30;

      // 1. Time Factor (Rush Hours: 08:00-09:30 and 17:00-19:00)
      const isRushHour = (hour >= 8 && hour < 10) || (hour >= 17 && hour < 19);
      if (isRushHour) {
        density += 30;
        // School zones are even busier during morning rush
        if (isSchoolOpen && (nodeId === 'eski_istanbul' || nodeId === 'aysekadin' || nodeId === 'universite')) {
          density += 25;
        }
      }

      // 2. Weather Factor (Rainy)
      if (isRainy) {
        density += 15;
        // Bridges and narrow roads get more congested in rain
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
        // Border roads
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

      // 6. Lane Management Factor (Bottleneck or Flow Improvement)
      const laneCount = node?.isCritical ? 4 : 3;
      const currentActiveLanes = activeLanesOverrides[nodeId] !== undefined 
        ? activeLanesOverrides[nodeId] 
        : (density > 85 ? laneCount : (density > 60 ? Math.max(1, laneCount - 1) : 1));

      // If active lanes are fewer than recommended for this density, increase density (bottleneck)
      // If active lanes are more than recommended, decrease density (improved flow)
      const recommendedLanes = Math.ceil((density / 100) * laneCount) || 1;
      if (currentActiveLanes < recommendedLanes) {
        density += (recommendedLanes - currentActiveLanes) * 15;
      } else if (currentActiveLanes > recommendedLanes) {
        density -= (currentActiveLanes - recommendedLanes) * 10;
      }

      // Final calculation
      density = Math.max(5, Math.min(Math.round(density), 100));
      
      let status: 'low' | 'medium' | 'high' = 'low';
      if (density > 70) status = 'high';
      else if (density > 40) status = 'medium';

      const riskScore = Math.min(Math.round(density * 0.8 + (isRainy ? 15 : 0) + (density > 70 ? 10 : 0)), 100);
      
      const activeLanes = currentActiveLanes;
        
      // Deterministic trend based on density and time
      let trend: 'up' | 'down' | 'stable' = 'stable';
      if (isRushHour && hour < 9) trend = 'up';
      else if (isRushHour && hour > 18) trend = 'down';
      else if (density > 80) trend = 'up';
      else if (density < 30) trend = 'down';

      return { nodeId, density, status, riskScore, laneCount, activeLanes, trend };
    });

    const routes = [
      {
        id: 'route_1',
        from: 'Orduevi',
        to: 'Erasta',
        path: [[41.6771, 26.5555], [41.6725, 26.5685], [41.6620, 26.5750]],
        distance: '2.4 km',
        duration: '8 dk',
        riskLevel: 'low'
      },
      {
        id: 'route_2',
        from: 'Selimiye',
        to: 'Üniversite',
        path: [[41.6785, 26.5595], [41.6725, 26.5685], [41.6650, 26.5850], [41.6450, 26.6250]],
        distance: '5.1 km',
        duration: '12 dk',
        riskLevel: 'medium'
      },
      {
        id: 'route_3',
        from: 'Kıyık',
        to: 'Tunca Köprüsü',
        path: [[41.6820, 26.5650], [41.6785, 26.5595], [41.6771, 26.5555], [41.6700, 26.5500]],
        distance: '1.8 km',
        duration: '5 dk',
        riskLevel: 'low'
      },
      {
        id: 'route_4',
        from: 'Kapıkule Yolu',
        to: 'Orduevi',
        path: [[41.7150, 26.4950], [41.6950, 26.5250], [41.6771, 26.5555]],
        distance: '6.2 km',
        duration: '15 dk',
        riskLevel: isWeekendTourism ? 'medium' : 'low'
      },
      {
        id: 'route_5',
        from: 'Karaağaç',
        to: 'Valilik',
        path: [[41.6520, 26.5350], [41.6580, 26.5480], [41.6680, 26.5450], [41.6755, 26.5530]],
        distance: '3.2 km',
        duration: '10 dk',
        riskLevel: 'low'
      },
      {
        id: 'route_6',
        from: 'Otogar',
        to: 'Belediye',
        path: [[41.6420, 26.6150], [41.6450, 26.6250], [41.6650, 26.5850], [41.6770, 26.5540]],
        distance: '7.5 km',
        duration: '18 dk',
        riskLevel: 'medium'
      }
    ];

    res.json({ predictions, routes });
  });

  app.post("/api/update-lanes", (req, res) => {
    const { nodeId, activeLanes } = req.body;
    if (nodeId && activeLanes !== undefined) {
      activeLanesOverrides[nodeId] = activeLanes;
      res.json({ success: true, nodeId, activeLanes });
    } else {
      res.status(400).json({ error: "Invalid request" });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
