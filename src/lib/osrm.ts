import type { LatLng } from "./types";

/**
 * Fetch a driving route from OSRM (public demo).
 * Returns a polyline (array of [lat,lng]) or [] if none.
 */
export async function osrmRoute(waypoints: LatLng[]): Promise<LatLng[]> {
  if (!waypoints || waypoints.length < 2) return [];

  // OSRM expects lon,lat order
  const coords = waypoints.map(([lat, lng]) => `${lng},${lat}`).join(";");

  const url = `https://router.project-osrm.org/route/v1/driving/${coords}?overview=full&geometries=geojson&steps=false`;

  const res = await fetch(url);
  if (!res.ok) throw new Error(`OSRM error ${res.status}`);
  const json = await res.json();

  const route = json?.routes?.[0]?.geometry?.coordinates as [number, number][] | undefined;
  if (!route) return [];

  // Convert [lng,lat] -> [lat,lng]
  return route.map(([lng, lat]) => [lat, lng]);
}
