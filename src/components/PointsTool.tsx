import { useState } from "react";
import { Marker, Popup, useMapEvents } from "react-leaflet";
import type { LatLng, POI } from "@/lib/types";
import L from "leaflet";

const mk = new L.Icon.Default();

const uid = () => Math.random().toString(36).slice(2, 10);

function ClickToAddPOI({ onAdd }: { onAdd: (pt: LatLng) => void }) {
  useMapEvents({
    click(e) {
      const { lat, lng } = e.latlng;
      onAdd([+lat.toFixed(6), +lng.toFixed(6)]);
    },
  });
  return null;
}

export default function PointsTool({
  pois,
  setPois,
}: {
  pois: POI[];
  setPois: (next: POI[]) => void;
}) {
  const [editingId, setEditingId] = useState<string | null>(null);

  function onAdd(coord: LatLng) {
    const p: POI = { id: uid(), title: "New place", notes: "", coord };
    setPois([...(pois || []), p]);
    setEditingId(p.id);
  }

  function update(p: POI) {
    setPois((pois || []).map(x => (x.id === p.id ? p : x)));
  }

  function remove(id: string) {
    setPois((pois || []).filter(x => x.id !== id));
  }

  return (
    <>
      <ClickToAddPOI onAdd={onAdd} />
      {pois?.map((p) => (
        <Marker key={p.id} position={p.coord as any} icon={mk} draggable
          eventHandlers={{
            dragend: (e) => {
              const m = e.target as L.Marker;
              const { lat, lng } = m.getLatLng();
              update({ ...p, coord: [lat, lng] as LatLng });
            }
          }}
        >
          <Popup>
            <div className="space-y-2 w-56">
              <input
                className="w-full px-2 py-1 border rounded"
                value={p.title}
                onChange={(e) => update({ ...p, title: e.target.value })}
                onFocus={() => setEditingId(p.id)}
              />
              <textarea
                className="w-full px-2 py-1 border rounded"
                placeholder="Notes…"
                value={p.notes || ""}
                onChange={(e) => update({ ...p, notes: e.target.value })}
              />
              <div className="text-xs text-neutral-500">
                {p.coord[0].toFixed(5)}, {p.coord[1].toFixed(5)}
              </div>
              <div className="flex gap-2">
                <button className="px-2 py-1 border rounded" onClick={() => remove(p.id)}>Delete</button>
                <button className="px-2 py-1 border rounded" onClick={() => setEditingId(null)}>Close</button>
              </div>
            </div>
          </Popup>
        </Marker>
      ))}
    </>
  );
}
