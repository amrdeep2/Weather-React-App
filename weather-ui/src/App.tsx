import { useEffect, useMemo, useState } from "react";
import { fetchHourlyTemps, type HourlyPoint } from "./api/openMeteo";
import { HourlyChart } from "./components/HourlyChart";

function formatDayTime(iso: string) {
  const d = new Date(iso);
  return d.toLocaleString([], { weekday: "short", hour: "2-digit", minute: "2-digit" });
}

export default function App() {
  const [points, setPoints] = useState<HourlyPoint[]>([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState<string | null>(null);

  // Berlin (from your example URL)
  const lat = 52.52;
  const lon = 13.41;

  useEffect(() => {
    let cancelled = false;

    (async () => {
      try {
        setLoading(true);
        setErr(null);
        const data = await fetchHourlyTemps(lat, lon);
        if (cancelled) return;
        setPoints(data);
      } catch (e: any) {
        if (cancelled) return;
        setErr(e?.message ?? "Something went wrong");
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [lat, lon]);

  const summary = useMemo(() => {
    if (points.length === 0) return null;
    const temps = points.map((p) => p.tempC);
    const min = Math.min(...temps);
    const max = Math.max(...temps);
    const now = points[0];
    return { now, min, max };
  }, [points]);

  return (
    <div
      style={{
        maxWidth: 900,
        margin: "40px auto",
        padding: 16,
        fontFamily: "system-ui",
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "baseline",
          justifyContent: "space-between",
          gap: 12,
          marginBottom: 12,
        }}
      >
        <div>
          <h1 style={{ margin: 0 }}>Open-Meteo Hourly Temperature</h1>
          <p style={{ margin: "6px 0 0", color: "#666" }}>
            Location: Berlin (lat {lat}, lon {lon}) • No API key required
          </p>
        </div>
      </div>

      {loading && <p>Loading…</p>}
      {err && <p style={{ color: "crimson" }}>{err}</p>}

      {!loading && !err && summary && (
        <>
          {/* top cards */}
          <div style={{ display: "grid", gridTemplateColumns: "repeat(3, minmax(0, 1fr))", gap: 12 }}>
            <div style={{ padding: 14, border: "1px solid #e7e7e7", borderRadius: 14, background: "white" }}>
              <div style={{ color: "#666", fontSize: 12 }}>Now (approx)</div>
              <div style={{ fontSize: 28, fontWeight: 800 }}>{summary.now.tempC.toFixed(1)}°C</div>
              <div style={{ color: "#666", fontSize: 12 }}>{formatDayTime(summary.now.time)}</div>
            </div>

            <div style={{ padding: 14, border: "1px solid #e7e7e7", borderRadius: 14, background: "white" }}>
              <div style={{ color: "#666", fontSize: 12 }}>Next 48h min</div>
              <div style={{ fontSize: 28, fontWeight: 800 }}>{summary.min.toFixed(1)}°C</div>
              <div style={{ color: "#666", fontSize: 12 }}>lowest point in dataset</div>
            </div>

            <div style={{ padding: 14, border: "1px solid #e7e7e7", borderRadius: 14, background: "white" }}>
              <div style={{ color: "#666", fontSize: 12 }}>Next 48h max</div>
              <div style={{ fontSize: 28, fontWeight: 800 }}>{summary.max.toFixed(1)}°C</div>
              <div style={{ color: "#666", fontSize: 12 }}>highest point in dataset</div>
            </div>
          </div>

          {/* chart */}
          <div style={{ marginTop: 14 }}>
            <HourlyChart points={points} />
          </div>

          {/* list */}
          <div style={{ marginTop: 14, border: "1px solid #e7e7e7", borderRadius: 14, overflow: "hidden" }}>
            <div style={{ padding: 12, background: "white", borderBottom: "1px solid #eee", fontWeight: 700 }}>
              Hourly (next 48 hours)
            </div>

            <div style={{ maxHeight: 360, overflow: "auto", background: "white" }}>
              {points.map((p) => (
                <div
                  key={p.time}
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    padding: "10px 12px",
                    borderBottom: "1px solid #f2f2f2",
                  }}
                >
                  <span style={{ color: "#555" }}>{formatDayTime(p.time)}</span>
                  <span style={{ fontWeight: 700 }}>{p.tempC.toFixed(1)}°C</span>
                </div>
              ))}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
