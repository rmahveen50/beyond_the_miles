import { useEffect, useState } from "react";
import { Marker, Popup, useMapEvents } from "react-leaflet";
import type { LatLng } from "@/lib/types";
import { osrmRoute } from "@/lib/osrm";
import L from "leaflet";

const mk = new L.Icon.Default();

function ClickToAddWaypoint({ onAdd }: { onAdd: (pt: LatLng) => void }) {
  useMapEvents({
    click(e) {
      const { lat, lng } = e.latlng;
      onAdd([+lat.toFixed(6), +lng.toFixed(6)]);
    },
  });
  return null;
}

export default function DirectionsTool({
  waypoints,
  setWaypoints,
  setRouteFromDirections,
}: {
  waypoints: LatLng[];
  setWaypoints: (pts: LatLng[]) => void;
  setRouteFromDirections: (polyline: LatLng[]) => void;
}) {
  const [busy, setBusy] = useState(false);

  async function getDirections() {
    try {
      setBusy(true);
      const poly = await osrmRoute(waypoints);
      setRouteFromDirections(poly);
    } catch (e: any) {
      alert(e?.message || "Failed to fetch directions");
    } finally {
      setBusy(false);
    }
  }

  function clear() {
    setWaypoints([]);
    setRouteFromDirections([]);
  }

  function onAdd(pt: LatLng) {
    setWaypoints([...waypoints, pt]);
  }

  function updateWaypoint(i: number, pt: LatLng) {
    const next = [...waypoints];
    next[i] = pt;
    setWaypoints(next);
  }

  function remove(i: number) {
    const next = [...waypoints];
    next.splice(i, 1);
    setWaypoints(next);
  }

  return (
    <>
      {/* Click anywhere to add a waypoint */}
      <ClickToAddWaypoint onAdd={onAdd} />

      {/* Draggable markers for waypoints */}
      {waypoints.map((pt, i) => (
        <Marker
          key={i}
          position={pt as any}
          draggable
          icon={mk}
          eventHandlers={{
            dragend: (e) => {
              const m = e.target as L.Marker;
              const { lat, lng } = m.getLatLng();
              updateWaypoint(i, [+lat.toFixed(6), +lng.toFixed(6)]);
            },
          }}
        >
          <Popup>
            Waypoint #{i + 1}
            <div className="mt-2 flex gap-2">
              <button className="px-2 py-1 rounded border" onClick={() => remove(i)}>Remove</button>
            </div>
          </Popup>
        </Marker>
      ))}

      {/* Control bar (you can move this into your page UI if you prefer) */}
      <div className="absolute left-1/2 -translate-x-1/2 top-4 z-[999] flex gap-2">
        <button className="px-3 py-2 rounded-2xl border bg-white" onClick={clear}>Clear Waypoints</button>
        <button
          className={`px-3 py-2 rounded-2xl ${busy ? "bg-neutral-200 text-neutral-500" : "bg-neutral-900 text-white"}`}
          onClick={getDirections}
          disabled={busy || waypoints.length < 2}
          title="Add at least 2 waypoints"
        >
          {busy ? "Routing…" : "Get Directions"}
        </button>
      </div>
    </>
  );
}
