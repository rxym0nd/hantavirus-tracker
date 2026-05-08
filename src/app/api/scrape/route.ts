import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

// Use the SERVICE ROLE key server-side — this bypasses RLS and is never sent to the browser
const supabaseAdmin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

// Simple helper to generate a slight random offset for lat/lng
const randomize = (val: number) => val + (Math.random() - 0.5) * 2;

export async function POST(req: Request) {
  try {
    // 1. In a real scenario, we would scrape a specific URL using Cheerio
    // const response = await fetch('https://example.com/hantavirus-reports');
    // const html = await response.text();
    // const $ = cheerio.load(html);
    // ... logic to extract data ...

    // 2. Simulated Scrape Data
    const mockScrapedCases = [
      { 
        location_name: "YOSEMITE NP, CA", 
        lat: randomize(37.8651), 
        lng: randomize(-119.5383), 
        case_count: 1, 
        status: "Active",
        source_url: "https://example.cdc.gov/report/1"
      },
      { 
        location_name: "NEUQUEN, AR", 
        lat: randomize(-38.9516), 
        lng: randomize(-68.0591), 
        case_count: 3, 
        status: "Active",
        source_url: "https://example.msal.gob.ar/report/2"
      }
    ];

    // 3. Insert into Supabase
    const { data, error } = await supabaseAdmin
      .from('hantavirus_cases')
      .insert(mockScrapedCases)
      .select();

    if (error) {
      console.error("Supabase insert error:", error);
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({
      message: "Scrape successful",
      inserted_rows: data?.length || 0,
      data
    });

  } catch (error: any) {
    console.error("Scraper error:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
