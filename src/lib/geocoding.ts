export interface GeoPlace {
  name: string;
  lat: number;
  lon: number;
}

export async function searchPlaces(query: string): Promise<GeoPlace[]> {
  if (!query.trim()) return [];
  const url =
    `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(query)}&format=json&limit=5&addressdetails=1&featuretype=city&featuretype=town&featuretype=village&featuretype=hamlet`;
  const res = await fetch(url, {
    headers: { "Accept-Language": "ru", "User-Agent": "numerology-app/1.0" },
  });
  if (!res.ok) return [];
  const data = await res.json();
  const seen = new Set<string>();
  const results: GeoPlace[] = [];

  for (const item of data as { display_name: string; lat: string; lon: string; address: Record<string, string> }[]) {
    const a = item.address;
    const city = a.city || a.town || a.village || a.hamlet || a.county || a.state;
    const country = a.country;
    const name = city && country ? `${city}, ${country}` : item.display_name;
    if (seen.has(name)) continue;
    seen.add(name);
    results.push({ name, lat: parseFloat(item.lat), lon: parseFloat(item.lon) });
  }

  return results;
}
