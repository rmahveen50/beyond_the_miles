import { MapContainer, TileLayer, Polyline, Marker, Popup, useMapEvents } from "react-leaflet";
import L from "leaflet";
import type { LatLng, POI } from "@/lib/types";

L.Icon.Default.mergeOptions({
  iconRetinaUrl: "/leaflet/marker-icon-2x.png",
  iconUrl: "/leaflet/marker-icon.png",
  shadowUrl: "/leaflet/marker-shadow.png",
});

function ClickToAddPoints({ onAdd }: { onAdd: (latlng: LatLng) => void }) {
  useMapEvents({
    click(e) {
      const { lat, lng } = e.latlng;
      onAdd([+lat.toFixed(6), +lng.toFixed(6)]);
    },
  });
  return null;
}

export default function MapEditor({
  route,
  onAdd,            // keep your old add-to-route if you still want freehand clicking
  overlay,
}: {
  route: LatLng[];
  onAdd?: (latlng: LatLng) => void;
  overlay?: React.ReactNode;     // NEW: overlay tools (directions/points)
  pois?: POI[];                  // (optional if you want to render POIs here directly)
}) {
  return (
    <div className="relative h-[380px]">
      <MapContainer center={[37.773972, -122.431297]} zoom={4} style={{ height: "100%", width: "100%" }}>
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        {overlay /* renders markers/controls from tools */}

        {route.length > 0 && (
          <>
            <Polyline positions={route as any} />
            {route.map((pt, i) => (
              <Marker key={i} position={pt as any}>
                <Popup>#{i + 1} — {pt[0].toFixed(5)}, {pt[1].toFixed(5)}</Popup>
              </Marker>
            ))}
          </>
        )}
      </MapContainer>
    </div>
  );
}
