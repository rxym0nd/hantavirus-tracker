import dynamic from "next/dynamic";
import Dashboard from "@/features/metrics/components/Dashboard";
import { supabase } from "@/lib/supabase";
import { CaseData } from "@/features/map/components/Map";

import MapWrapper from "@/features/map/components/MapWrapper";

// For Next.js Server Components, we fetch data before rendering.
// Next.js handles Suspense automatically for async Server Components.
export default async function Home() {
  // Fetch initial data from Supabase
  const { data, error } = await supabase
    .from('hantavirus_cases')
    .select('*')
    .order('reported_at', { ascending: false });

  let initialData: CaseData[] = [];
  
  if (error) {
    console.log("Supabase not configured or unreachable. Running in offline fallback mode.");
    // Fallback to mock data if Supabase isn't configured yet
    initialData = [
      { id: "1", lat: 35.8617, lng: 104.1954, location_name: "SHAANXI, CN", case_count: 3, reported_at: "2026-05-07T12:00:00Z", status: "Active" },
      { id: "2", lat: -38.4161, lng: -63.6167, location_name: "CHUBUT, AR", case_count: 12, reported_at: "2026-05-06T12:00:00Z", status: "Contained" },
      { id: "3", lat: 36.1162, lng: -119.6816, location_name: "CALIFORNIA, US", case_count: 1, reported_at: "2026-05-05T12:00:00Z", status: "Contained" }
    ];
  } else {
    initialData = data as CaseData[];
  }

  return (
    <main style={{ position: "relative", width: "100vw", height: "100vh", overflow: "hidden" }}>
      {/* Background Map Layer */}
      <div style={{ position: "absolute", top: 0, left: 0, width: "100%", height: "100%", zIndex: 1 }}>
        <MapWrapper initialData={initialData} />
      </div>

      {/* Foreground Overlay Layer */}
      <div style={{ position: "absolute", top: 0, left: 0, width: "100%", height: "100%", zIndex: 10, pointerEvents: "none" }}>
        <Dashboard initialData={initialData} />
      </div>
    </main>
  );
}
