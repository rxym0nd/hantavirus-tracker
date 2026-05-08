"use client";

import { useEffect, useState } from "react";
import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import L from "leaflet";
import { supabase } from "@/lib/supabase";

// Fix leaflet marker icon issues in Next.js
delete (L.Icon.Default.prototype as any)._getIconUrl;

// Custom industrial radar dot icon
const virusIcon = new L.DivIcon({
  className: "virus-dot-container",
  html: `<div class="virus-dot"></div>`,
  iconSize: [10, 10],
  iconAnchor: [5, 5],
});

export interface CaseData {
  id: string;
  lat: number;
  lng: number;
  location_name: string;
  case_count: number;
  reported_at: string;
  status: "Active" | "Contained";
}

export default function GlobalMap({ initialData }: { initialData: CaseData[] }) {
  const [mounted, setMounted] = useState(false);
  const [cases, setCases] = useState<CaseData[]>(initialData);

  useEffect(() => {
    setMounted(true);
    
    // Subscribe to realtime updates
    const channel = supabase
      .channel('public:hantavirus_cases')
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'hantavirus_cases' }, payload => {
        setCases(current => [payload.new as CaseData, ...current]);
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  if (!mounted) return <div style={{ height: "100%", width: "100%", background: "#050505" }} />;

  return (
    <MapContainer
      center={[20, 0]}
      zoom={3}
      style={{ height: "100%", width: "100%", zIndex: 0 }}
      zoomControl={true}
    >
      <TileLayer
        attribution='&copy; <a href="https://carto.com/attributions">CARTO</a>'
        url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
      />
      
      {cases.map((c) => (
        <Marker key={c.id} position={[c.lat, c.lng]} icon={virusIcon}>
          <Popup>
            <div style={{ minWidth: "180px" }}>
              <div style={{ marginBottom: "8px", paddingBottom: "4px", borderBottom: "1px solid var(--panel-border)" }}>
                <span style={{ fontSize: "10px", color: "var(--text-muted)", display: "block" }}>LOC_ID: {c.id.slice(0, 8)}</span>
                <h4 style={{ margin: "4px 0 0 0", color: "#fff", fontFamily: "var(--font-sans)" }}>{c.location_name}</h4>
              </div>
              <p style={{ margin: "4px 0", fontSize: "12px", color: "var(--text-muted)", display: "flex", justifyContent: "space-between" }}>
                <span>CASES</span> <span className="data-value" style={{ color: "var(--accent-red)", fontSize: "14px" }}>{String(c.case_count).padStart(4, '0')}</span>
              </p>
              <p style={{ margin: "4px 0", fontSize: "12px", color: "var(--text-muted)", display: "flex", justifyContent: "space-between" }}>
                <span>STATUS</span> <span className="data-value" style={{ color: c.status === "Active" ? "var(--accent-red)" : "var(--accent-green)" }}>{c.status.toUpperCase()}</span>
              </p>
              <p style={{ margin: "8px 0 0 0", fontSize: "10px", color: "var(--text-muted)" }}>
                LOGGED: {new Date(c.reported_at).toISOString()}
              </p>
            </div>
          </Popup>
        </Marker>
      ))}
    </MapContainer>
  );
}
