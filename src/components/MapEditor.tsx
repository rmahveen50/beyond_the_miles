import { MapContainer, TileLayer, Polyline, Marker, Popup, useMapEvents } from "react-leaflet";
import type { LatLng } from "@/lib/types";
import L from "leaflet";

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

export default function MapEditor({ route, onAdd }: { route: LatLng[]; onAdd: (latlng: LatLng) => void; }) {
  return (
    <div className="h-[380px]">
      <MapContainer center={[37.773972, -122.431297]} zoom={4} style={{ height: "100%", width: "100%" }}>
        <TileLayer attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors' url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
        <ClickToAddPoints onAdd={onAdd} />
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
