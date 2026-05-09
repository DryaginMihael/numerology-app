export interface GeoPlace {
  name: string;
  lat: number;
  lon: number;
}

export async function searchPlaces(query: string): Promise<GeoPlace[]> {
  if (!query.trim()) return [];
  const url =
    `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(query)}&format=json&limit=5&addressdetails=0`;
  const res = await fetch(url, {
    headers: { "Accept-Language": "ru", "User-Agent": "numerology-app/1.0" },
  });
  if (!res.ok) return [];
  const data = await res.json();
  return data.map((item: { display_name: string; lat: string; lon: string }) => ({
    name: item.display_name,
    lat: parseFloat(item.lat),
    lon: parseFloat(item.lon),
  }));
}
