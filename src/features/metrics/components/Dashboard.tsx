"use client";

import { useEffect, useState } from "react";
import { CaseData } from "../../map/components/Map";
import { supabase } from "@/lib/supabase";

export default function Dashboard({ initialData }: { initialData: CaseData[] }) {
  const [cases, setCases] = useState<CaseData[]>(initialData);

  useEffect(() => {
    const channel = supabase
      .channel('public:hantavirus_cases:dashboard')
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'hantavirus_cases' }, payload => {
        setCases(current => [payload.new as CaseData, ...current]);
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  const totalCases = cases.reduce((acc, curr) => acc + curr.case_count, 0);
  const activeOutbreaks = cases.filter(c => c.status === "Active").length;

  return (
    <aside style={styles.sidebar}>
      <div className="panel" style={styles.panel}>
        
        {/* Header */}
        <div style={styles.header}>
          <div>
            <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "4px" }}>
              <div style={styles.statusIndicator}></div>
              <span style={{ fontSize: "10px", color: "var(--accent-red)", fontFamily: "var(--font-mono)" }}>SYS_ONLINE</span>
            </div>
            <h1 style={{ fontSize: "1.25rem", margin: 0, letterSpacing: "0.1em" }}>HANTAVIRUS</h1>
            <p style={{ fontSize: "0.65rem", color: "var(--text-muted)", margin: 0, letterSpacing: "0.2em", fontFamily: "var(--font-mono)" }}>GLOBAL.TRACKING.NODE</p>
          </div>
        </div>

        {/* Global Metrics */}
        <div style={styles.metricsContainer}>
          <div style={styles.metricBox}>
            <div style={styles.metricLabel}>TOTAL_CASES_YTD</div>
            <div className="data-value" style={styles.metricValue}>{String(totalCases).padStart(6, '0')}</div>
          </div>
          <div style={styles.metricBox}>
            <div style={styles.metricLabel}>ACTIVE_ZONES</div>
            <div className="data-value" style={{ ...styles.metricValue, color: "var(--accent-red)" }}>
              {String(activeOutbreaks).padStart(4, '0')}
            </div>
          </div>
        </div>

        {/* Live Event Feed */}
        <div style={{ marginTop: "32px", flex: 1, display: "flex", flexDirection: "column" }}>
          <div style={styles.feedHeader}>
            <span style={styles.feedTitle}>EVENT_LOG</span>
            <span style={{ fontSize: "10px", color: "var(--text-muted)", fontFamily: "var(--font-mono)" }}>{cases.length} ENTRIES</span>
          </div>
          
          <div style={styles.feed}>
            {cases.length === 0 ? (
              <div style={{ padding: "16px", textAlign: "center", color: "var(--text-muted)", fontFamily: "var(--font-mono)", fontSize: "12px" }}>
                AWAITING_DATA...
              </div>
            ) : (
              cases.map((c) => (
                <div key={c.id} style={styles.feedItem}>
                  <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "8px" }}>
                    <span style={{ fontSize: "0.85rem", fontWeight: 700, color: "#fff" }}>{c.location_name}</span>
                    <span className="data-value" style={{ 
                      fontSize: "10px", 
                      color: c.status === "Active" ? "var(--accent-red)" : "var(--accent-green)",
                      border: `1px solid ${c.status === "Active" ? "var(--accent-red-dim)" : "rgba(0, 255, 102, 0.2)"}`,
                      padding: "2px 4px"
                    }}>
                      [{c.status.toUpperCase()}]
                    </span>
                  </div>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end" }}>
                    <div style={{ display: "flex", flexDirection: "column" }}>
                      <span style={{ fontSize: "8px", color: "var(--text-muted)", fontFamily: "var(--font-mono)" }}>CASES</span>
                      <span className="data-value" style={{ color: "var(--text-main)", fontSize: "14px" }}>{String(c.case_count).padStart(4, '0')}</span>
                    </div>
                    <div style={{ fontSize: "9px", color: "var(--text-muted)", fontFamily: "var(--font-mono)" }}>
                      {new Date(c.reported_at).toISOString().split('T')[0]}
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
        
        {/* Footer */}
        <div style={styles.footer}>
          <span style={{ display: "flex", alignItems: "center", gap: "6px" }}>
            <span style={{ width: "4px", height: "4px", background: "var(--text-muted)" }}></span>
            DATA SYNC: REALTIME
          </span>
        </div>
      </div>
    </aside>
  );
}

const styles: { [key: string]: React.CSSProperties } = {
  sidebar: {
    width: "380px",
    height: "100%",
    pointerEvents: "auto",
    padding: "24px",
    position: "absolute",
    top: 0,
    left: 0,
    zIndex: 10,
  },
  panel: {
    height: "100%",
    display: "flex",
    flexDirection: "column",
    backgroundColor: "rgba(10, 10, 10, 0.9)", // slightly transparent to show map underneath just barely
    backdropFilter: "blur(4px)",
  },
  header: {
    marginBottom: "32px",
    borderBottom: "1px solid var(--panel-border)",
    paddingBottom: "16px",
  },
  statusIndicator: {
    width: "8px",
    height: "8px",
    backgroundColor: "var(--accent-red)",
    animation: "radar-ping 2s infinite",
  },
  metricsContainer: {
    display: "flex",
    flexDirection: "column",
    gap: "16px",
  },
  metricBox: {
    border: "1px solid var(--panel-border)",
    padding: "16px",
    background: "#000",
  },
  metricLabel: {
    fontSize: "10px",
    color: "var(--text-muted)",
    fontFamily: "var(--font-mono)",
    marginBottom: "8px",
  },
  metricValue: {
    fontSize: "2rem",
    lineHeight: 1,
  },
  feedHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    borderBottom: "1px solid var(--panel-border)",
    paddingBottom: "8px",
    marginBottom: "12px",
  },
  feedTitle: {
    fontSize: "12px",
    fontFamily: "var(--font-mono)",
    color: "var(--text-main)",
  },
  feed: {
    display: "flex",
    flexDirection: "column",
    gap: "8px",
    overflowY: "auto",
    flex: 1,
  },
  feedItem: {
    border: "1px solid var(--panel-border)",
    padding: "12px",
    background: "#050505",
  },
  footer: {
    marginTop: "24px",
    paddingTop: "16px",
    borderTop: "1px solid var(--panel-border)",
    fontSize: "9px",
    color: "var(--text-muted)",
    fontFamily: "var(--font-mono)",
  }
};
