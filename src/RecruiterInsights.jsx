// RecruiterInsights.jsx — recruiter "Hiring insights": trends, funnel, hiring and rejection analysis.
// Charts are plain SVG (no chart library). Every chart has hover tooltips and a "Table" view.

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import "./RecruiterInsights.css";

const C1 = "#257de0"; // series 1 (blue)
const C2 = "#f47230"; // series 2 (orange)
const GRID = "#E9E8F2";

const PERIODS = [[30, "30 days"], [90, "3 months"], [180, "6 months"], [365, "1 year"]];

function useWidth() {
  const ref = useRef(null);
  const [w, setW] = useState(600);
  useLayoutEffect(() => {
    if (!ref.current) return;
    const ro = new ResizeObserver(([e]) => setW(Math.max(260, Math.floor(e.contentRect.width))));
    ro.observe(ref.current);
    return () => ro.disconnect();
  }, []);
  return [ref, w];
}

function niceMax(v) {
  if (v <= 4) return 4;
  const p = Math.pow(10, Math.floor(Math.log10(v)));
  for (const m of [1, 2, 2.5, 5, 10]) if (m * p >= v) return m * p;
  return v;
}

function weekLabel(iso, short = false) {
  const d = new Date(`${iso}T00:00:00`);
  return d.toLocaleDateString("en-IN", short ? { day: "numeric", month: "short" } : { day: "numeric", month: "short", year: "numeric" });
}

function Tooltip({ tip }) {
  if (!tip) return null;
  return (
    <div className="ri-tip" style={{ left: tip.x, top: tip.y }} role="status">
      <div className="ri-tip-title">{tip.title}</div>
      {tip.rows.map(([label, value, color]) => (
        <div key={label} className="ri-tip-row">
          {color && <i style={{ background: color }} />}
          <strong>{value}</strong>
          <span>{label}</span>
        </div>
      ))}
    </div>
  );
}

/* Vertical bars: one series over time */
function BarChart({ labels, values, color = C1, name, height = 210 }) {
  const [ref, w] = useWidth();
  const [tip, setTip] = useState(null);
  const pad = { l: 34, r: 8, t: 10, b: 26 };
  const max = niceMax(Math.max(1, ...values));
  const iw = w - pad.l - pad.r;
  const ih = height - pad.t - pad.b;
  const step = iw / values.length;
  const bw = Math.max(3, Math.min(34, step - 2));
  const y = (v) => pad.t + ih - (v / max) * ih;
  const every = Math.ceil(values.length / Math.max(2, Math.floor(iw / 64)));
  const ticks = [0, max / 2, max];

  return (
    <div className="ri-plot" ref={ref}>
      <svg width={w} height={height} role="img" aria-label={`${name} per week`}>
        {ticks.map((t) => (
          <g key={t}>
            <line x1={pad.l} x2={w - pad.r} y1={y(t)} y2={y(t)} stroke={GRID} />
            <text x={pad.l - 6} y={y(t) + 4} textAnchor="end" className="ri-axis">{Math.round(t)}</text>
          </g>
        ))}
        {values.map((v, i) => {
          const x = pad.l + i * step + (step - bw) / 2;
          const h = Math.max(0, (v / max) * ih);
          const r = Math.min(4, bw / 2, h);
          const top = pad.t + ih - h;
          const d = h <= 0 ? "" : `M${x},${pad.t + ih} V${top + r} Q${x},${top} ${x + r},${top} H${x + bw - r} Q${x + bw},${top} ${x + bw},${top + r} V${pad.t + ih} Z`;
          return (
            <g key={i}>
              {d && <path d={d} fill={color} opacity={tip && tip.i !== i ? 0.55 : 1} />}
              <rect
                x={pad.l + i * step} y={pad.t} width={step} height={ih} fill="transparent" tabIndex={0}
                aria-label={`Week of ${weekLabel(labels[i])}: ${v} ${name}`}
                onPointerMove={(e) => setTip({ i, x: Math.min(e.nativeEvent.offsetX + 12, w - 170), y: Math.max(0, e.nativeEvent.offsetY - 50), title: `Week of ${weekLabel(labels[i])}`, rows: [[name, v]] })}
                onFocus={() => setTip({ i, x: Math.min(pad.l + i * step, w - 170), y: 0, title: `Week of ${weekLabel(labels[i])}`, rows: [[name, v]] })}
                onPointerLeave={() => setTip(null)} onBlur={() => setTip(null)}
              />
            </g>
          );
        })}
        <line x1={pad.l} x2={w - pad.r} y1={pad.t + ih} y2={pad.t + ih} stroke="#C9C7DA" />
        {labels.map((l, i) => i % every === 0 && (
          <text key={l} x={pad.l + i * step + step / 2} y={height - 8} textAnchor="middle" className="ri-axis">{weekLabel(l, true)}</text>
        ))}
      </svg>
      <Tooltip tip={tip} />
    </div>
  );
}

/* Lines: several series over time, crosshair + one tooltip with every series */
function LineChart({ labels, series, height = 220 }) {
  const [ref, w] = useWidth();
  const [hover, setHover] = useState(null);
  const pad = { l: 34, r: 78, t: 12, b: 26 };
  const max = niceMax(Math.max(1, ...series.flatMap((s) => s.values)));
  const iw = w - pad.l - pad.r;
  const ih = height - pad.t - pad.b;
  const n = labels.length;
  const x = (i) => pad.l + (n === 1 ? iw / 2 : (i / (n - 1)) * iw);
  const y = (v) => pad.t + ih - (v / max) * ih;
  const every = Math.ceil(n / Math.max(2, Math.floor(iw / 64)));
  const ticks = [0, max / 2, max];

  // End labels: keep them at least 14px apart
  const ends = series.map((s) => ({ name: s.name, color: s.color, y: y(s.values[n - 1] || 0) })).sort((a, b) => a.y - b.y);
  for (let k = 1; k < ends.length; k++) if (ends[k].y - ends[k - 1].y < 14) ends[k].y = ends[k - 1].y + 14;

  function move(e) {
    const px = e.nativeEvent.offsetX;
    const i = Math.max(0, Math.min(n - 1, Math.round(((px - pad.l) / iw) * (n - 1))));
    setHover(i);
  }

  return (
    <div className="ri-plot" ref={ref}>
      <svg width={w} height={height} role="img" aria-label={series.map((s) => s.name).join(" and ") + " per week"} onPointerMove={move} onPointerLeave={() => setHover(null)}>
        {ticks.map((t) => (
          <g key={t}>
            <line x1={pad.l} x2={w - pad.r} y1={y(t)} y2={y(t)} stroke={GRID} />
            <text x={pad.l - 6} y={y(t) + 4} textAnchor="end" className="ri-axis">{Math.round(t)}</text>
          </g>
        ))}
        <line x1={pad.l} x2={w - pad.r} y1={pad.t + ih} y2={pad.t + ih} stroke="#C9C7DA" />
        {labels.map((l, i) => i % every === 0 && (
          <text key={l} x={x(i)} y={height - 8} textAnchor="middle" className="ri-axis">{weekLabel(l, true)}</text>
        ))}
        {hover != null && <line x1={x(hover)} x2={x(hover)} y1={pad.t} y2={pad.t + ih} stroke="#9D9AB8" strokeWidth="1" />}
        {series.map((s) => (
          <g key={s.name}>
            <polyline fill="none" stroke={s.color} strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" points={s.values.map((v, i) => `${x(i)},${y(v)}`).join(" ")} />
            {hover != null && <circle cx={x(hover)} cy={y(s.values[hover])} r="5" fill={s.color} stroke="#fff" strokeWidth="2" />}
          </g>
        ))}
        {ends.map((e) => (
          <g key={e.name}>
            <circle cx={w - pad.r + 8} cy={e.y} r="4" fill={e.color} />
            <text x={w - pad.r + 16} y={e.y + 4} className="ri-endlabel">{e.name}</text>
          </g>
        ))}
      </svg>
      {hover != null && (
        <Tooltip tip={{
          x: Math.min(x(hover) + 12, w - 170), y: 0,
          title: `Week of ${weekLabel(labels[hover])}`,
          rows: series.map((s) => [s.name, s.values[hover], s.color]),
        }} />
      )}
    </div>
  );
}

/* Horizontal bars: categories (funnel, reasons, stages) */
function HBars({ rows, color = C1, total, valueSuffix = "" }) {
  const [tip, setTip] = useState(null);
  const max = Math.max(1, ...rows.map((r) => r.value));
  return (
    <div className="ri-hbars">
      {rows.map((r, i) => (
        <div
          key={r.label} className="ri-hbar" tabIndex={0}
          onPointerEnter={() => setTip(i)} onPointerLeave={() => setTip(null)} onFocus={() => setTip(i)} onBlur={() => setTip(null)}
        >
          <span className="ri-hbar-label">{r.label}</span>
          <span className="ri-hbar-track">
            <span className="ri-hbar-fill" style={{ width: `${(r.value / max) * 100}%`, background: color, opacity: tip != null && tip !== i ? 0.55 : 1 }} />
          </span>
          <span className="ri-hbar-value">
            <strong>{r.value}{valueSuffix}</strong>
            {total ? <small>{Math.round((100 * r.value) / total)}%</small> : null}
          </span>
          {tip === i && r.note && <span className="ri-hbar-note">{r.note}</span>}
        </div>
      ))}
    </div>
  );
}

function Card({ title, sub, children, table, legend }) {
  const [asTable, setAsTable] = useState(false);
  return (
    <section className="ri-card">
      <div className="ri-card-head">
        <div>
          <h3>{title}</h3>
          {sub && <p>{sub}</p>}
        </div>
        {table && (
          <button type="button" className="ri-toggle" onClick={() => setAsTable((v) => !v)} aria-pressed={asTable}>
            {asTable ? "Chart" : "Table"}
          </button>
        )}
      </div>
      {legend && !asTable && (
        <div className="ri-legend">
          {legend.map(([name, color]) => <span key={name}><i style={{ background: color }} />{name}</span>)}
        </div>
      )}
      {asTable && table ? (
        <div className="ri-table-wrap">
          <table className="ri-table">
            <thead><tr>{table.head.map((h) => <th key={h}>{h}</th>)}</tr></thead>
            <tbody>{table.rows.map((r, i) => <tr key={i}>{r.map((c, j) => <td key={j}>{c}</td>)}</tr>)}</tbody>
          </table>
        </div>
      ) : children}
    </section>
  );
}

function Kpi({ label, value, hint }) {
  return (
    <div className="ri-kpi">
      <p>{label}</p>
      <strong>{value ?? "–"}</strong>
      {hint && <small>{hint}</small>}
    </div>
  );
}

export default function RecruiterInsights({ apiBase, token }) {
  const [days, setDays] = useState(90);
  const [jobId, setJobId] = useState("");
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = useCallback(() => {
    setLoading(true);
    setError("");
    const q = new URLSearchParams({ days: String(days) });
    if (jobId) q.set("job_id", jobId);
    fetch(`${apiBase}/insights?${q}`, { headers: { Authorization: `Bearer ${token}` } })
      .then(async (res) => {
        const d = await res.json().catch(() => ({}));
        if (!res.ok) throw new Error(d.detail || "Couldn't load insights");
        setData(d);
      })
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, [apiBase, token, days, jobId]);

  useEffect(() => { load(); }, [load]);

  const k = data?.kpis || {};
  const weeks = data?.weekly || [];
  const labels = weeks.map((w) => w.week_start);
  const funnel = data?.funnel || [];
  const applied = funnel[0]?.count || 0;
  const reasons = data?.rejection_reasons || [];
  const stages = data?.rejection_stages || [];
  const perJob = data?.per_job || [];
  const hasData = applied > 0 || k.hired > 0 || k.rejected > 0;

  return (
    <div className="ri">
      <div className="ri-filters">
        <div className="ri-chips" role="group" aria-label="Period">
          {PERIODS.map(([d, l]) => (
            <button key={d} type="button" className={days === d ? "is-on" : ""} onClick={() => setDays(d)}>{l}</button>
          ))}
        </div>
        <select value={jobId} onChange={(e) => setJobId(e.target.value)} aria-label="Job">
          <option value="">All jobs</option>
          {(data?.jobs || []).map((j) => <option key={j.id} value={j.id}>{j.job_code ? `${j.job_code} · ` : ""}{j.title}{j.is_active ? "" : " (closed)"}</option>)}
        </select>
      </div>

      {error && <p className="ri-error">{error}</p>}
      {loading && !data && <p className="ri-muted">Loading your hiring insights...</p>}

      {data && (
        <>
          <div className="ri-kpis">
            <Kpi label="Applications" value={k.applications} hint={`${k.open_jobs} open job${k.open_jobs === 1 ? "" : "s"}`} />
            <Kpi label="Shortlisted" value={k.shortlisted} hint={applied ? `${Math.round((100 * k.shortlisted) / applied)}% of applicants` : null} />
            <Kpi label="Hired" value={k.hired} hint={k.avg_days_to_hire != null ? `${k.avg_days_to_hire} days to hire on average` : null} />
            <Kpi label="Offers sent" value={k.offers_sent} hint={k.offer_acceptance_rate != null ? `${k.offer_acceptance_rate}% accepted · ${k.offers_pending} waiting` : k.offers_pending ? `${k.offers_pending} waiting for reply` : null} />
            <Kpi label="Rejected" value={k.rejected} hint={k.rejection_rate != null ? `${k.rejection_rate}% of closed applications` : null} />
          </div>

          {!hasData && (
            <section className="ri-card ri-empty">
              <h3>No hiring activity in this period yet</h3>
              <p>As candidates apply and you move them through the stages, your trends, funnel and rejection analysis appear here.</p>
            </section>
          )}

          {hasData && (
            <>
              <Card
                title="Applications per week"
                sub="How many people applied to your jobs each week"
                table={{ head: ["Week of", "Applications"], rows: weeks.map((w) => [weekLabel(w.week_start), w.applications]) }}
              >
                <BarChart labels={labels} values={weeks.map((w) => w.applications)} name="applications" />
              </Card>

              <Card
                title="Hires and rejections per week"
                sub="When you moved applicants to Hired or Rejected"
                legend={[["Hired", C1], ["Rejected", C2]]}
                table={{ head: ["Week of", "Hired", "Rejected"], rows: weeks.map((w) => [weekLabel(w.week_start), w.hired, w.rejected]) }}
              >
                <LineChart labels={labels} series={[{ name: "Hired", color: C1, values: weeks.map((w) => w.hired) }, { name: "Rejected", color: C2, values: weeks.map((w) => w.rejected) }]} />
              </Card>

              <div className="ri-two">
                <Card
                  title="Hiring funnel"
                  sub="How far applicants from this period got"
                  table={{ head: ["Stage", "Reached", "% of applicants"], rows: funnel.map((f) => [f.label, f.count, applied ? `${Math.round((100 * f.count) / applied)}%` : "–"]) }}
                >
                  <HBars total={applied} rows={funnel.map((f, i) => ({
                    label: f.label, value: f.count,
                    note: i > 0 && funnel[i - 1].count ? `${Math.round((100 * f.count) / funnel[i - 1].count)}% moved on from ${funnel[i - 1].label}` : null,
                  }))} />
                  {applied > 0 && <p className="ri-muted ri-foot">{Math.round((100 * (funnel[4]?.count || 0)) / applied)}% of applicants were hired.</p>}
                </Card>

                <Card
                  title="Why applicants were rejected"
                  sub="The reason you chose when rejecting"
                  table={{ head: ["Reason", "Rejected"], rows: reasons.map((r) => [r.label, r.count]) }}
                >
                  {reasons.length === 0 ? <p className="ri-muted">No rejections in this period.</p> : <HBars rows={reasons.map((r) => ({ label: r.label, value: r.count }))} total={k.rejected} color={C2} />}
                </Card>
              </div>

              <div className="ri-two">
                <Card
                  title="At which stage people were rejected"
                  sub="Early rejections often mean the job post needs clearer requirements"
                  table={{ head: ["Stage", "Rejected"], rows: stages.map((r) => [r.label, r.count]) }}
                >
                  {stages.length === 0 ? <p className="ri-muted">No rejections in this period.</p> : <HBars rows={stages.map((r) => ({ label: r.label, value: r.count }))} total={k.rejected} color={C2} />}
                </Card>

                <Card title="Offers" sub="Offer letters sent in this period">
                  <div className="ri-offers">
                    <div><strong>{k.offers_sent}</strong><span>Sent</span></div>
                    <div><strong>{k.offers_accepted}</strong><span>Accepted</span></div>
                    <div><strong>{k.offers_declined}</strong><span>Declined</span></div>
                    <div><strong>{k.offers_pending}</strong><span>Waiting</span></div>
                  </div>
                  {k.lois_sent > 0 && <p className="ri-muted ri-foot">Letters of Intent: {k.lois_sent} sent, {k.lois_accepted} confirmed by candidates.</p>}
                  <p className="ri-muted ri-foot">Send a Letter of Intent or offer letter from an applicant's card.</p>
                </Card>
              </div>
            </>
          )}

          {perJob.length > 0 && (
            <section className="ri-card">
              <div className="ri-card-head"><div><h3>By job</h3><p>All-time numbers for each job post</p></div></div>
              <div className="ri-table-wrap">
                <table className="ri-table">
                  <thead><tr><th>Job</th><th>Applications</th><th>In progress</th><th>Offer</th><th>Hired</th><th>Rejected</th><th>Days open</th></tr></thead>
                  <tbody>
                    {perJob.map((j) => (
                      <tr key={j.job_id}>
                        <td><strong>{j.title}</strong>{!j.is_active && <span className="ri-closed">closed</span>}{j.job_code && <div style={{ fontFamily: "ui-monospace, Menlo, monospace", fontSize: 11.5, color: "#3F31B5" }}>{j.job_code}</div>}</td>
                        <td>{j.applications}</td><td>{j.in_progress}</td><td>{j.offer}</td><td>{j.hired}</td><td>{j.rejected}</td><td>{j.days_open ?? "–"}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          )}

          {data.tracking_since && (
            <p className="ri-muted ri-note">Stage dates and rejection reasons are recorded from {new Date(data.tracking_since).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}. Older hires and rejections are counted in the week the candidate applied.</p>
          )}
        </>
      )}
    </div>
  );
}
