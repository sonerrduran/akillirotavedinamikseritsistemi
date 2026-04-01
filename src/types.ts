export interface TrafficNode {
  id: string;
  name: string;
  lat: number;
  lng: number;
  isCritical?: boolean;
}

export const EDİRNE_NODES: TrafficNode[] = [
  { id: 'orduevi', name: 'Orduevi Kavşağı', lat: 41.6771, lng: 26.5555, isCritical: true },
  { id: 'aysekadin', name: 'Ayşekadın Mevkii', lat: 41.6725, lng: 26.5685 },
  { id: 'eski_istanbul', name: 'Eski İstanbul Yolu (Okullar)', lat: 41.6650, lng: 26.5850, isCritical: true },
  { id: 'kiyik', name: 'Kıyık Caddesi', lat: 41.6820, lng: 26.5620 },
  { id: 'tunca_koprusu', name: 'Tunca Köprüsü', lat: 41.6680, lng: 26.5450, isCritical: true },
  { id: 'meric_koprusu', name: 'Meriç Köprüsü', lat: 41.6580, lng: 26.5480, isCritical: true },
  { id: 'erasta', name: 'Erasta AVM', lat: 41.6620, lng: 26.5750 },
  { id: 'universite', name: 'Trakya Üniversitesi (Balkan Yerleşkesi)', lat: 41.6450, lng: 26.6250 },
  { id: 'selimiye', name: 'Selimiye Çevresi', lat: 41.6785, lng: 26.5595, isCritical: true },
  { id: 'kapikule_yolu', name: 'Kapıkule Giriş Yolu', lat: 41.7050, lng: 26.5150 },
  { id: 'karaagac', name: 'Karaağaç Girişi', lat: 41.6520, lng: 26.5350 },
  { id: 'pazarkule', name: 'Pazarkule Sınır Kapısı Yolu', lat: 41.6550, lng: 26.4950 },
  { id: 'sarayici', name: 'Sarayiçi (Kırkpınar)', lat: 41.6920, lng: 26.5580 },
  { id: 'fatih', name: 'Fatih Mahallesi Kavşağı', lat: 41.6680, lng: 26.5780 },
  { id: 'istasyon', name: 'Eski İstasyon Caddesi', lat: 41.6650, lng: 26.5650 },
  { id: 'sukurupasa', name: 'Şükrüpaşa Anıtı Çevresi', lat: 41.6750, lng: 26.5750 },
  { id: 'margi', name: 'Margi Outlet Kavşağı', lat: 41.6630, lng: 26.5720 },
  { id: 'devlet_hastanesi', name: 'Edirne Devlet Hastanesi', lat: 41.6580, lng: 26.5950 },
  { id: 'otogar', name: 'Şehirlerarası Otogar Girişi', lat: 41.6420, lng: 26.6150 },
  { id: 'yeni_imaret', name: 'Yeniimaret Köprüsü', lat: 41.6750, lng: 26.5420 },
  { id: 'yildirim', name: 'Yıldırım Beyazıt Külliyesi', lat: 41.6850, lng: 26.5350 },
  { id: 'gazimihal', name: 'Gazimihal Köprüsü', lat: 41.6780, lng: 26.5380 },
  { id: 'bulgar_kilisesi', name: 'Bulgar Kilisesi Mevkii', lat: 41.6850, lng: 26.5650 },
  { id: 'bugday_pazari', name: 'Buğday Pazarı Kavşağı', lat: 41.6720, lng: 26.5520 },
  { id: 'balik_pazari', name: 'Balık Pazarı Caddesi', lat: 41.6760, lng: 26.5580 },
  { id: 'bedesten', name: 'Bedesten Çarşısı Girişi', lat: 41.6775, lng: 26.5570 },
  { id: 'ali_pasa', name: 'Ali Paşa Çarşısı (Orta Kapı)', lat: 41.6765, lng: 26.5560 },
  { id: 'belediye', name: 'Belediye Binası Önü', lat: 41.6770, lng: 26.5540 },
  { id: 'valilik', name: 'Valilik Kavşağı', lat: 41.6755, lng: 26.5530 },
  { id: 'trakya_birlik', name: 'Trakya Birlik Kavşağı', lat: 41.6610, lng: 26.5820 },
  { id: 'sanayi_1', name: 'Eski Sanayi Girişi', lat: 41.6690, lng: 26.5880 },
  { id: 'sanayi_2', name: 'Yeni Sanayi Sitesi', lat: 41.6600, lng: 26.6050 },
  { id: 'toki_1', name: 'Şükrüpaşa TOKİ Konutları', lat: 41.6820, lng: 26.5850 },
  { id: 'toki_2', name: 'Fatih TOKİ Konutları', lat: 41.6720, lng: 26.5950 },
  { id: 'kocasinan', name: 'Kocasinan Mahallesi', lat: 41.6650, lng: 26.5920 },
  { id: 'barutluk', name: 'Barutluk Tabyaları Yolu', lat: 41.6880, lng: 26.5750 },
  { id: 'builly', name: 'Builly Caddesi Kavşağı', lat: 41.6700, lng: 26.5620 },
  { id: 'mimar_sinan', name: 'Mimar Sinan Caddesi', lat: 41.6740, lng: 26.5600 },
  { id: 'saraclar', name: 'Saraçlar Caddesi Girişi', lat: 41.6750, lng: 26.5550 },
  { id: 'cilingirler', name: 'Çilingirler Çarşısı', lat: 41.6780, lng: 26.5585 },
  { id: 'darussifa', name: 'Darüşşifa Müzesi Yolu', lat: 41.6860, lng: 26.5320 },
  { id: 'loz_park', name: 'Lozan Parkı Çevresi', lat: 41.6500, lng: 26.5380 },
  { id: 'kent_orman', name: 'Kent Ormanı Girişi', lat: 41.6450, lng: 26.5450 },
  { id: 'bosnakoy', name: 'Bosnaköy Yolu Ayrımı', lat: 41.6350, lng: 26.5550 },
  { id: 'havsa_yolu', name: 'Havsa-İstanbul Çıkışı', lat: 41.6380, lng: 26.6350 },
  { id: 'lalapasa_yolu', name: 'Lalapaşa Yolu Ayrımı', lat: 41.6950, lng: 26.5750 },
  { id: 'suakacagi', name: 'Suakacağı Yolu', lat: 41.7150, lng: 26.5450 },
  { id: 'musabeyli', name: 'Musabeyli Köyü Yolu', lat: 41.7250, lng: 26.5850 },
  { id: 'karakas', name: 'Karakaş Mahallesi Kavşağı', lat: 41.6730, lng: 26.5480 },
  { id: 'sabuni', name: 'Sabuni Mahallesi', lat: 41.6760, lng: 26.5520 },
];

export interface PredictionParams {
  hour: number;
  dayOfWeek: number; // 0-6
  isSchoolOpen: boolean;
  isRainy: boolean;
  isEventDay: boolean; // Kırkpınar, Ulus Pazarı etc.
  isWeekendTourism: boolean;
}

export interface NodeTraffic {
  nodeId: string;
  density: number; // 0-100
  status: 'low' | 'medium' | 'high';
  riskScore: number;
  laneCount: number;
  activeLanes: number;
  trend: 'up' | 'down' | 'stable';
}

export interface RouteSuggestion {
  id: string;
  from: string;
  to: string;
  path: [number, number][];
  distance: string;
  duration: string;
  riskLevel: 'low' | 'medium' | 'high';
}

export interface POILocation {
  id: string;
  name: string;
  lat: number;
  lng: number;
  type: 'hospital' | 'government' | 'park' | 'school' | 'mall' | 'landmark';
  address?: string;
  phone?: string;
}

export const EDİRNE_POIS: POILocation[] = [
  // Hastaneler
  { id: 'devlet_hastanesi', name: 'Edirne Devlet Hastanesi', lat: 41.6580, lng: 26.5950, type: 'hospital', address: 'Şükrüpaşa Mah. Hastane Sok.', phone: '0284 225 10 10' },
  { id: 'sultan_hastanesi', name: 'Sultan 1. Murat Devlet Hastanesi', lat: 41.6850, lng: 26.5350, type: 'hospital', address: 'Yıldırım Beyazıt Külliyesi', phone: '0284 223 11 11' },
  { id: 'ozel_ritim', name: 'Özel Ritim Hastanesi', lat: 41.6720, lng: 26.5800, type: 'hospital', address: '1. Murat Mah. Sanayi Cad.', phone: '0284 225 20 20' },
  { id: 'medicalpark', name: 'Medicalpark Edirne', lat: 41.6650, lng: 26.5850, type: 'hospital', address: 'Mimar Sinan Mah. Hastane Cad.', phone: '0284 444 44 44' },
  
  // Devlet Daireleri
  { id: 'valilik', name: 'Edirne Valiliği', lat: 41.6755, lng: 26.5530, type: 'government', address: 'Vali Günay Caddesi No:1', phone: '0284 213 10 00' },
  { id: 'belediye', name: 'Edirne Belediyesi', lat: 41.6770, lng: 26.5540, type: 'government', address: 'Belediye Meydanı No:1', phone: '0284 225 40 00' },
  { id: 'nufus', name: 'Nüfus Müdürlüğü', lat: 41.6760, lng: 26.5520, type: 'government', address: 'Belediye Kampüsü', phone: '0284 225 41 00' },
  { id: 'vergi_dairesi', name: 'Vergi Dairesi Başkanlığı', lat: 41.6780, lng: 26.5500, type: 'government', address: 'Mithatpaşa Mah. Vergi Dairesi Sok.', phone: '0284 225 60 00' },
  { id: 'sgk', name: 'SGK Edirne İl Müdürlüğü', lat: 41.6730, lng: 26.5850, type: 'government', address: '1. Murat Mah. Sosyal Güvenlik Bul.', phone: '0284 225 30 00' },
  
  // Parklar ve Yeşil Alanlar
  { id: 'kent_orman', name: 'Kent Ormanı', lat: 41.6450, lng: 26.5450, type: 'park', address: 'Karaağaç Girişi' },
  { id: 'lozan_park', name: 'Lozan Parkı', lat: 41.6500, lng: 26.5380, type: 'park', address: 'Lozan Anıtı Yanı' },
  { id: 'sarayici', name: 'Sarayiçi Mesire Alanı', lat: 41.6920, lng: 26.5580, type: 'park', address: 'Sarayiçi, Tunca Nehri Kıyısı' },
  { id: 'tunca_nehri', name: 'Tunca Nehri Parkı', lat: 41.6680, lng: 26.5450, type: 'park', address: 'Tunca Köprüsü Çevresi' },
  { id: 'meric_nehri', name: 'Meriç Nehri Kenarı', lat: 41.6580, lng: 26.5480, type: 'park', address: 'Meriç Köprüsü Çevresi' },
  
  // Okullar ve Eğitim
  { id: 'trakya_universite', name: 'Trakya Üniversitesi', lat: 41.6450, lng: 26.6250, type: 'school', address: 'Balkan Yerleşkesi' },
  { id: 'edirne_lisesi', name: 'Edirne Lisesi', lat: 41.6780, lng: 26.5560, type: 'school', address: 'Kaleiçi, Saraçlar Caddesi Yakını' },
  { id: 'fatih_koleji', name: 'Fatih Koleji', lat: 41.6680, lng: 26.5780, type: 'school', address: 'Fatih Mah. Eğitim Sok.' },
  { id: 'anadolu_lisesi', name: 'Edirne Anadolu Lisesi', lat: 41.6650, lng: 26.5850, type: 'school', address: 'Mimar Sinan Mah.' },
  
  // Alışveriş ve Önemli Noktalar
  { id: 'erasta', name: 'Erasta AVM', lat: 41.6620, lng: 26.5750, type: 'mall', address: '1. Murat Mah. Sanayi Cad.' },
  { id: 'margi', name: 'Margi Outlet', lat: 41.6630, lng: 26.5720, type: 'mall', address: 'Mimar Sinan Mah.' },
  { id: 'selimiye', name: 'Selimiye Camii', lat: 41.6785, lng: 26.5595, type: 'landmark', address: 'Meydan Cad. No:3' },
  { id: 'eski_camii', name: 'Eski Camii', lat: 41.6770, lng: 26.5570, type: 'landmark', address: 'Kaleiçi' },
  { id: 'uc_serefeli', name: 'Üç Şerefeli Camii', lat: 41.6760, lng: 26.5560, type: 'landmark', address: 'Kaleiçi' },
];

export const getPOIIcon = (type: string) => {
  switch (type) {
    case 'hospital': return '🏥';
    case 'government': return '🏛️';
    case 'park': return '🌳';
    case 'school': return '🎓';
    case 'mall': return '🛒';
    case 'landmark': return '🏛️';
    default: return '📍';
  }
};

export const getPOITypeLabel = (type: string) => {
  switch (type) {
    case 'hospital': return 'Hastane';
    case 'government': return 'Devlet Dairesi';
    case 'park': return 'Park';
    case 'school': return 'Okul';
    case 'mall': return 'AVM';
    case 'landmark': return 'Tarihi Yer';
    default: return 'Nokta';
  }
};
