import React, { useMemo, useState } from "react";
import { createRoot } from "react-dom/client";
import {
  Area, AreaChart, Bar, BarChart, CartesianGrid, ResponsiveContainer,
  Tooltip, XAxis, YAxis
} from "recharts";
import {
  ArrowDownToLine, ArrowUpRight, Building2, CalendarDays, CheckCircle2,
  ChevronDown, CircleAlert, FileJson, FileText, Landmark, Menu, ShieldCheck,
  TrendingDown, TrendingUp, X
} from "lucide-react";
import filingsData from "../public/filings.json";
import "./styles.css";

const money = (value) => `₹${Number(value).toFixed(1)} Cr`;
const pct = (value) => `${value > 0 ? "+" : ""}${value.toFixed(1)}%`;

function validateFilings(filings) {
  const issues = [];
  filings.forEach((f, index) => {
    if (f.revenue == null || f.expenses == null || f.profit == null) {
      issues.push({ severity: "warning", year: f.financial_year, title: "Missing financial value", detail: "One or more financial fields are blank. The record is retained, but growth calculations may be incomplete." });
    } else if (Math.abs((f.revenue - f.expenses) - f.profit) > 0.051) {
      issues.push({ severity: "warning", year: f.financial_year, title: "Profit does not reconcile", detail: `Revenue minus expenses is ${(f.revenue - f.expenses).toFixed(1)} crore, while reported profit is ${f.profit.toFixed(1)} crore. The reported profit is displayed without silently changing the source.` });
    }
    if (f.summary_profit != null && Math.abs(f.summary_profit - f.profit) > 0.051) {
      issues.push({ severity: "critical", year: f.financial_year, title: "Two profit figures in the filing", detail: `The summary reports ₹${f.summary_profit.toFixed(1)} crore, but the detailed statement reports ₹${f.profit.toFixed(1)} crore. The detailed statement is used in the chart, and both source values are preserved in the downloadable JSON.` });
    }
    if (index > 0) {
      const previous = filings[index - 1];
      const gap = new Date(f.filed_on) - new Date(previous.filed_on);
      if (gap > 400 * 24 * 60 * 60 * 1000) {
        issues.push({ severity: "info", year: f.financial_year, title: "Longer gap between filing dates", detail: "The gap between the displayed filing dates is longer than 400 days. This is a timing observation only, not a conclusion that a filing was late." });
      }
    }
  });
  return issues;
}

function App() {
  const [activeTab, setActiveTab] = useState("Overview");
  const [showAll, setShowAll] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const company = filingsData.company;
  const filings = filingsData.filings;
  const issues = useMemo(() => validateFilings(filings), [filings]);
  const latest = filings[filings.length - 1];
  const previous = filings[filings.length - 2];
  const revenueChange = ((latest.revenue - previous.revenue) / previous.revenue) * 100;
  const profitChange = ((latest.profit - previous.profit) / Math.abs(previous.profit)) * 100;
  const chartData = filings.map(f => ({ year: f.financial_year.replace("FY ", ""), Revenue: f.revenue, Profit: f.profit }));
  const visibleFilings = showAll ? [...filings].reverse() : [...filings].reverse().slice(0, 3);

  const downloadJson = () => {
    const blob = new Blob([JSON.stringify(filingsData, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "aarohan-industrial-systems-filings.json";
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  };

  const navItems = ["Overview", "Financials", "Filings", "Data quality"];
  const scrollTo = (name) => {
    setActiveTab(name);
    setMenuOpen(false);
    document.getElementById(name.toLowerCase().replace(" ", "-"))?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <div className="app-shell">
      <header className="topbar">
        <a className="brand" href="#top" aria-label="FileSure home">
          <span className="brand-mark"><ShieldCheck size={21} /></span>
          <span>filesure<span className="brand-dot">.</span></span>
        </a>
        <div className="topbar-right">
          <span className="demo-pill"><span className="pulse" /> DEMO COMPANY</span>
          <button className="download-btn" onClick={downloadJson}><ArrowDownToLine size={16} /> <span>Download filings</span></button>
          <button className="mobile-menu" aria-label="Toggle menu" onClick={() => setMenuOpen(!menuOpen)}>{menuOpen ? <X /> : <Menu />}</button>
        </div>
      </header>

      {menuOpen && <div className="mobile-nav">{navItems.map(item => <button key={item} onClick={() => scrollTo(item)}>{item}</button>)}</div>}

      <main id="top" className="page">
        <div className="breadcrumb"><span>Companies</span><span>/</span><span>Maharashtra</span><span>/</span><strong>Company story</strong></div>

        <section className="company-heading">
          <div className="company-icon"><Building2 size={27} /></div>
          <div className="company-title">
            <div className="title-line"><h1>{company.name}</h1><span className="status"><span /> Active</span></div>
            <div className="company-meta">
              <span><Landmark size={14} /> {company.cin}</span>
              <span>{company.industry}</span>
              <span><CalendarDays size={14} /> Incorporated 14 Aug 2019</span>
            </div>
          </div>
          <button className="outline-download" onClick={downloadJson}><FileJson size={17} /> Export JSON</button>
        </section>

        <nav className="section-nav" aria-label="Page sections">
          {navItems.map(item => <button key={item} className={activeTab === item ? "selected" : ""} onClick={() => scrollTo(item)}>{item}</button>)}
        </nav>

        <section className="intro-row" id="overview">
          <div>
            <div className="eyebrow">COMPANY AT A GLANCE <span>•</span> FY 2020–21 TO FY 2024–25</div>
            <h2>A story of recovery<br className="desktop-break" /> and steady growth.</h2>
            <p className="intro-copy">Aarohan’s revenue dipped in FY 2022–23, but the business returned to profit the following year. The latest filing shows its strongest revenue and profit in this five-year snapshot.</p>
          </div>
          <div className="story-callout">
            <div className="callout-icon"><TrendingUp size={19} /></div>
            <div><span className="callout-label">THE BIG PICTURE</span><strong>Revenue grew 156%</strong><p>from ₹8.4 Cr in FY 2020–21 to ₹21.5 Cr in FY 2024–25.</p></div>
          </div>
        </section>

        <section className="metrics-grid" aria-label="Key financial metrics">
          <Metric title="Latest revenue" value={money(latest.revenue)} change={pct(revenueChange)} positive subtitle="vs. previous financial year" icon={<TrendingUp size={18} />} />
          <Metric title="Latest profit" value={money(latest.profit)} change={pct(profitChange)} positive subtitle="vs. previous financial year" icon={<Landmark size={18} />} />
          <Metric title="Best revenue year" value="FY 2024–25" subtitle="₹21.5 Cr reported revenue" icon={<ArrowUpRight size={18} />} />
          <Metric title="Data quality flags" value={String(issues.length).padStart(2, "0")} subtitle="Items worth a closer look" icon={<CircleAlert size={18} />} alert />
        </section>

        <section className="content-grid" id="financials">
          <div className="panel financial-panel">
            <div className="panel-heading"><div><div className="eyebrow">FINANCIAL PERFORMANCE</div><h3>Revenue &amp; profit over time</h3></div><span className="unit-label">INR crore</span></div>
            <div className="legend"><span><i className="legend-revenue" /> Revenue</span><span><i className="legend-profit" /> Profit</span></div>
            <div className="chart-wrap">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData} margin={{ top: 12, right: 8, left: -18, bottom: 0 }}>
                  <defs><linearGradient id="revFill" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#3468d4" stopOpacity={0.18}/><stop offset="100%" stopColor="#3468d4" stopOpacity={0.01}/></linearGradient></defs>
                  <CartesianGrid stroke="#edf0f5" strokeDasharray="3 4" vertical={false}/>
                  <XAxis dataKey="year" tick={{ fill: "#8993a5", fontSize: 11 }} axisLine={false} tickLine={false} dy={9}/>
                  <YAxis tick={{ fill: "#8993a5", fontSize: 11 }} axisLine={false} tickLine={false} />
                  <Tooltip contentStyle={{ border: "1px solid #e8ecf2", borderRadius: 12, boxShadow: "0 8px 24px #1b2b4a12" }} formatter={(v, name) => [`₹${Number(v).toFixed(1)} Cr`, name]}/>
                  <Area type="monotone" dataKey="Revenue" stroke="#3468d4" strokeWidth={2.7} fill="url(#revFill)" activeDot={{ r: 5 }}/>
                  <Area type="monotone" dataKey="Profit" stroke="#1a9b78" strokeWidth={2.7} fill="none" activeDot={{ r: 5 }}/>
                </AreaChart>
              </ResponsiveContainer>
            </div>
            <div className="chart-foot"><span><i className="dot-blue" /> Revenue rose in four of five years</span><span><i className="dot-green" /> Profit recovered after FY 2022–23</span></div>
          </div>

          <div className="panel highlights-panel">
            <div className="eyebrow">WHAT CHANGED</div><h3>Five-year highlights</h3>
            <div className="highlight-list">
              <Highlight icon={<TrendingUp />} tone="green" title="Revenue more than doubled" text="Revenue increased from ₹8.4 Cr to ₹21.5 Cr across the period." />
              <Highlight icon={<TrendingDown />} tone="orange" title="One loss-making year" text="FY 2022–23 recorded a loss of ₹0.8 Cr as expenses exceeded revenue." />
              <Highlight icon={<CheckCircle2 />} tone="blue" title="Profitability returned" text="The company reported a ₹2.1 Cr profit in FY 2023–24." />
            </div>
            <div className="highlight-note"><span>Reading the numbers</span><p>These are reported figures from synthetic filings. Growth is calculated from the values shown; it is not an audit opinion.</p></div>
          </div>
        </section>

        <section className="panel timeline-panel" id="filings">
          <div className="panel-heading"><div><div className="eyebrow">THE COMPANY JOURNEY</div><h3>What happened, year by year</h3></div><button className="text-btn" onClick={() => setShowAll(!showAll)}>{showAll ? "Show less" : "View all years"} <ChevronDown size={15} className={showAll ? "rotate" : ""}/></button></div>
          <div className="timeline">
            {visibleFilings.map((f, idx) => <div className="timeline-item" key={f.financial_year}>
              <div className="timeline-rail"><span className={f.profit < 0 ? "timeline-dot loss" : "timeline-dot"} /><span className="timeline-line"/></div>
              <div className="timeline-content">
                <div className="timeline-top"><strong>{f.financial_year}</strong><span className="filing-tag"><FileText size={12}/>{f.form}</span><span className="filed-date">Filed {new Date(f.filed_on).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" })}</span></div>
                <p>{f.event}</p>
                <div className="timeline-numbers"><span>Revenue <b>{money(f.revenue)}</b></span><span>Profit <b className={f.profit < 0 ? "negative" : "positive"}>{money(f.profit)}</b></span></div>
              </div>
            </div>)}
          </div>
        </section>

        <section className="panel quality-panel" id="data-quality">
          <div className="panel-heading"><div><div className="eyebrow">TRANSPARENCY FIRST</div><h3>Data quality &amp; observations</h3><p className="panel-subtitle">We checked the figures before turning them into a story. Here is what needs attention.</p></div><span className="issue-count"><CircleAlert size={15}/>{issues.length} flags</span></div>
          <div className="issue-list">
            {issues.map((issue, i) => <div className="issue" key={i}>
              <div className={`issue-symbol ${issue.severity}`}>{issue.severity === "critical" ? <CircleAlert size={17}/> : <FileText size={17}/>}</div>
              <div className="issue-body"><div className="issue-title-row"><strong>{issue.title}</strong><span className={`severity ${issue.severity}`}>{issue.severity === "critical" ? "Needs review" : issue.severity === "warning" ? "Warning" : "Observation"}</span></div><span className="issue-year">{issue.year}</span><p>{issue.detail}</p></div>
            </div>)}
          </div>
          <div className="method-note"><ShieldCheck size={18}/><div><strong>How we handled the data</strong><p>Source values are preserved. We use the detailed statement profit for the financial chart, flag the conflicting summary figure, and avoid treating a filing-date gap as proof of non-compliance. No missing or conflicting value is silently corrected.</p></div></div>
        </section>

        <section className="bottom-banner">
          <div className="banner-icon"><FileJson size={22}/></div><div><strong>Want to inspect the source data?</strong><p>Download the full synthetic filing dataset, including notes and data limitations.</p></div>
          <button onClick={downloadJson}><ArrowDownToLine size={16}/> Download JSON</button>
        </section>
        <footer><div className="footer-brand"><span className="brand-mark small"><ShieldCheck size={15}/></span> filesure.</div><span>Illustrative demo · Not an official MCA record</span><span>© 2026 FileSure concept project</span></footer>
      </main>
    </div>
  );
}

function Metric({ title, value, change, positive, subtitle, icon, alert }) {
  return <div className="metric-card"><div className="metric-top"><span>{title}</span><span className={`metric-icon ${alert ? "alert" : ""}`}>{icon}</span></div><div className="metric-value">{value}</div><div className="metric-bottom">{change && <span className={`change ${positive ? "up" : "down"}`}>{change}</span>}<span>{subtitle}</span></div></div>;
}
function Highlight({ icon, tone, title, text }) {
  return <div className="highlight"><span className={`highlight-icon ${tone}`}>{icon}</span><div><strong>{title}</strong><p>{text}</p></div></div>;
}

createRoot(document.getElementById("root")).render(<App />);
