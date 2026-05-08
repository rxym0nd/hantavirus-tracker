"use client";

import { useEffect, useState } from "react";
import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import L from "leaflet";

// Fix leaflet marker icon issues in Next.js
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
});

// Custom glowing dot icon
const virusIcon = new L.DivIcon({
  className: "virus-dot-container",
  html: `<div class="virus-dot"></div>`,
  iconSize: [14, 14],
  iconAnchor: [7, 7],
});

interface CaseData {
  id: string;
  lat: number;
  lng: number;
  location: string;
  cases: number;
  date: string;
  status: "Active" | "Contained";
}

export default function Map({ data }: { data: CaseData[] }) {
  // Ensure the map only renders on the client side
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) return <div style={{ height: "100%", width: "100%", background: "#0a0a0a" }} />;

  return (
    <MapContainer
      center={[20, 0]}
      zoom={3}
      style={{ height: "100%", width: "100%", zIndex: 0 }}
      zoomControl={false} // We can add custom controls if we want, or use default but reposition
    >
      {/* Dark premium tile layer from CartoDB */}
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>'
        url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
      />
      
      {data.map((c) => (
        <Marker key={c.id} position={[c.lat, c.lng]} icon={virusIcon}>
          <Popup>
            <div style={{ minWidth: "150px" }}>
              <h4 style={{ margin: "0 0 8px 0", color: "#fff", borderBottom: "1px solid rgba(255,255,255,0.1)", paddingBottom: "4px" }}>
                {c.location}
              </h4>
              <p style={{ margin: "4px 0", fontSize: "14px", color: "#ccc" }}><strong>Cases:</strong> <span style={{ color: "#ff3b3b" }}>{c.cases}</span></p>
              <p style={{ margin: "4px 0", fontSize: "14px", color: "#ccc" }}><strong>Date:</strong> {c.date}</p>
              <p style={{ margin: "4px 0", fontSize: "14px", color: "#ccc" }}>
                <strong>Status:</strong> <span style={{ color: c.status === "Active" ? "#ff3b3b" : "#4ade80" }}>{c.status}</span>
              </p>
            </div>
          </Popup>
        </Marker>
      ))}
    </MapContainer>
  );
}
