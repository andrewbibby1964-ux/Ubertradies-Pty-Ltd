export type Coord = { lat: number; lng: number };

export const REGION_COORDS: Record<string, Coord> = {
  Sydney: { lat: -33.8688, lng: 151.2093 },
  "Central Coast": { lat: -33.425, lng: 151.342 },
  Newcastle: { lat: -32.9283, lng: 151.7817 },
  Melbourne: { lat: -37.8136, lng: 144.9631 },
  Brisbane: { lat: -27.4698, lng: 153.0251 },
  "Gold Coast": { lat: -28.0167, lng: 153.4 },
  Perth: { lat: -31.9505, lng: 115.8605 },
  Adelaide: { lat: -34.9285, lng: 138.6007 },
  Canberra: { lat: -35.2809, lng: 149.13 },
  Hobart: { lat: -42.8821, lng: 147.3272 },
  Darwin: { lat: -12.4634, lng: 130.8456 },
  Auckland: { lat: -36.8509, lng: 174.7645 },
  Wellington: { lat: -41.2866, lng: 174.7756 },
  Christchurch: { lat: -43.532, lng: 172.6362 },
  Hamilton: { lat: -37.787, lng: 175.2793 },
  Tauranga: { lat: -37.6878, lng: 176.1651 },
  Queenstown: { lat: -45.0312, lng: 168.6626 },
  Dunedin: { lat: -45.8788, lng: 170.5028 },
  London: { lat: 51.5074, lng: -0.1278 },
  Manchester: { lat: 53.4808, lng: -2.2426 },
  Birmingham: { lat: 52.4862, lng: -1.8904 },
  Toronto: { lat: 43.6532, lng: -79.3832 },
  Vancouver: { lat: 49.2827, lng: -123.1207 },
  "New York": { lat: 40.7128, lng: -74.006 },
  "Los Angeles": { lat: 34.0522, lng: -118.2437 },
  Singapore: { lat: 1.3521, lng: 103.8198 },
  Dubai: { lat: 25.2048, lng: 55.2708 },
  "Hong Kong": { lat: 22.3193, lng: 114.1694 },
  Paris: { lat: 48.8566, lng: 2.3522 },
  Berlin: { lat: 52.52, lng: 13.405 },
  Madrid: { lat: 40.4168, lng: -3.7038 },
  Mumbai: { lat: 19.076, lng: 72.8777 },
  Tokyo: { lat: 35.6762, lng: 139.6503 },
  Johannesburg: { lat: -26.2041, lng: 28.0473 },
  "São Paulo": { lat: -23.5558, lng: -46.6396 },
  Nairobi: { lat: -1.2921, lng: 36.8219 },
  Westlands: { lat: -1.267, lng: 36.811 },
  Mombasa: { lat: -4.0435, lng: 39.6682 },
  Ponsonby: { lat: -36.8485, lng: 174.743 },
  Hackney: { lat: 51.545, lng: -0.0553 },
  "Tiong Bahru": { lat: 1.286, lng: 103.827 },
  Jumeirah: { lat: 25.204, lng: 55.24 },
  "Te Aro": { lat: -41.294, lng: 174.777 },
  Ancoats: { lat: 53.485, lng: -2.226 },
  "Mexico City": { lat: 19.4326, lng: -99.1332 },
  Lagos: { lat: 6.5244, lng: 3.3792 },
  Cairo: { lat: 30.0444, lng: 31.2357 },
  Bangkok: { lat: 13.7563, lng: 100.5018 },
  Seoul: { lat: 37.5665, lng: 126.978 },
  Jakarta: { lat: -6.2088, lng: 106.8456 },
  Manila: { lat: 14.5995, lng: 120.9842 },
  Istanbul: { lat: 41.0082, lng: 28.9784 },
  "Buenos Aires": { lat: -34.6037, lng: -58.3816 },
  Chicago: { lat: 41.8781, lng: -87.6298 },
  Edinburgh: { lat: 55.9533, lng: -3.1883 },
  Glasgow: { lat: 55.8642, lng: -4.2518 },
  Belfast: { lat: 54.5973, lng: -5.9301 },
  Cardiff: { lat: 51.4816, lng: -3.1791 },
  Leith: { lat: 55.976, lng: -3.17 },
  Finnieston: { lat: 55.864, lng: -4.292 },
  Canton: { lat: 51.48, lng: -3.2 },
  "Titanic Quarter": { lat: 54.608, lng: -5.91 },
};

export function coordsForPlace(place: string | null | undefined): Coord | null {
  const key = (place ?? "").trim();
  return REGION_COORDS[key] ?? null;
}

export function distanceKm(a: Coord, b: Coord): number {
  const toRad = (value: number) => (value * Math.PI) / 180;
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const lat1 = toRad(a.lat);
  const lat2 = toRad(b.lat);
  const h =
    Math.sin(dLat / 2) ** 2 + Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLng / 2) ** 2;
  return 6371 * 2 * Math.atan2(Math.sqrt(h), Math.sqrt(1 - h));
}
