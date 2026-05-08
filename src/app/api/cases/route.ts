import { NextResponse } from 'next/server';

export async function GET() {
  // In a real app, this would fetch from a database or external CDC/WHO API
  const mockData = [
    { id: "1", lat: 35.8617, lng: 104.1954, location: "Shaanxi, China", cases: 3, date: "2026-05-06", status: "Active" },
    { id: "2", lat: -38.4161, lng: -63.6167, location: "Chubut, Argentina", cases: 12, date: "2026-05-02", status: "Contained" },
    { id: "3", lat: 36.1162, lng: -119.6816, location: "California, USA", cases: 1, date: "2026-04-28", status: "Contained" },
    { id: "4", lat: -16.2902, lng: -63.5887, location: "Santa Cruz, Bolivia", cases: 5, date: "2026-05-07", status: "Active" },
    { id: "5", lat: 51.1657, lng: 10.4515, location: "Bavaria, Germany", cases: 2, date: "2026-05-01", status: "Contained" }
  ];

  return NextResponse.json({
    updatedAt: new Date().toISOString(),
    totalCases: mockData.reduce((acc, curr) => acc + curr.cases, 0),
    activeOutbreaks: mockData.filter(d => d.status === "Active").length,
    cases: mockData
  });
}
