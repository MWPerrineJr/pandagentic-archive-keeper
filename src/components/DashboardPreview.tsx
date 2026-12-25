import { useState } from "react";
import { ExternalLink, MonitorPlay } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { ShowcaseDashboard } from "@/data/site";

function Histogram({
  title,
  bars,
  color,
  xLabel,
}: {
  title: string;
  bars: number[];
  color: string;
  xLabel: string;
}) {
  const max = Math.max(...bars);
  const width = 260;
  const height = 110;
  const gap = 2;
  const barWidth = (width - gap * (bars.length - 1)) / bars.length;

  return (
    <div className="rounded-md border border-slate-200 bg-white p-3">
      <p className="text-[11px] font-medium text-slate-700">{title}</p>
      <svg viewBox={`0 0 ${width} ${height}`} className="mt-2 h-24 w-full" aria-hidden="true">
        {bars.map((value, index) => {
          const barHeight = (value / max) * 88;
          const x = index * (barWidth + gap);
          return (
            <rect
              key={`${title}-${index}`}
              x={x}
              y={height - barHeight}
              width={barWidth}
              height={barHeight}
              fill={color}
              opacity={0.85}
              rx={1}
            />
          );
        })}
      </svg>
      <div className="mt-1 flex justify-between text-[9px] text-slate-400">
        <span>{xLabel}</span>
        <span>Frequency</span>
      </div>
    </div>
  );
}

function ScatterChart() {
  const points = [
    { x: 38, y: 72, color: "#636EFA" },
    { x: 52, y: 64, color: "#EF553B" },
    { x: 70, y: 58, color: "#00CC96" },
    { x: 88, y: 50, color: "#AB63FA" },
    { x: 104, y: 46, color: "#FFA15A" },
    { x: 122, y: 40, color: "#19D3F3" },
    { x: 140, y: 36, color: "#FF6692" },
    { x: 158, y: 30, color: "#B6E880" },
    { x: 48, y: 80, color: "#636EFA" },
    { x: 96, y: 62, color: "#00CC96" },
    { x: 130, y: 48, color: "#FFA15A" },
    { x: 168, y: 28, color: "#19D3F3" },
    { x: 62, y: 70, color: "#EF553B" },
    { x: 150, y: 42, color: "#AB63FA" },
    { x: 178, y: 22, color: "#FF6692" },
  ];

  return (
    <div className="rounded-md border border-slate-200 bg-white p-3">
      <p className="text-[11px] font-medium text-slate-700">Sales vs COGS by country</p>
      <svg viewBox="0 0 220 110" className="mt-2 h-28 w-full" aria-hidden="true">
        <line x1="24" y1="96" x2="210" y2="96" stroke="#E5E7EB" />
        <line x1="24" y1="12" x2="24" y2="96" stroke="#E5E7EB" />
        <line x1="28" y1="90" x2="200" y2="18" stroke="#CBD5E1" strokeDasharray="3 3" />
        {points.map((point) => (
          <circle
            key={`${point.x}-${point.y}-${point.color}`}
            cx={point.x}
            cy={point.y}
            r="4.5"
            fill={point.color}
            opacity="0.8"
          />
        ))}
      </svg>
    </div>
  );
}

function ForecastChart() {
  const train = "M16 78 C 40 74, 58 62, 80 58 S 120 54, 148 42";
  const actual = "M148 42 C 162 38, 174 46, 188 40";
  const forecast = "M148 42 C 164 48, 176 36, 204 28";

  return (
    <div className="rounded-md border border-slate-200 bg-white p-3">
      <p className="text-[11px] font-medium text-slate-700">
        Monthly net sales: forecast vs actual
      </p>
      <svg viewBox="0 0 220 110" className="mt-2 h-28 w-full" aria-hidden="true">
        <line x1="16" y1="92" x2="208" y2="92" stroke="#E5E7EB" />
        <path d={train} fill="none" stroke="#4682B4" strokeWidth="2.4" />
        <path d={actual} fill="none" stroke="#111827" strokeWidth="2.4" />
        <path d={forecast} fill="none" stroke="#EA580C" strokeWidth="2.4" strokeDasharray="5 4" />
      </svg>
      <div className="mt-1 flex gap-3 text-[9px] text-slate-500">
        <span className="inline-flex items-center gap-1">
          <span className="h-1.5 w-3 rounded-full bg-[#4682B4]" /> Train
        </span>
        <span className="inline-flex items-center gap-1">
          <span className="h-1.5 w-3 rounded-full bg-slate-900" /> Actual
        </span>
        <span className="inline-flex items-center gap-1">
          <span className="h-1.5 w-3 rounded-sm border border-dashed border-orange-600" /> ARIMA
        </span>
      </div>
    </div>
  );
}

function BoxPlotChart() {
  return (
    <div className="rounded-md border border-slate-200 bg-white p-3">
      <p className="text-[11px] font-medium text-slate-700">Salary by gender</p>
      <svg viewBox="0 0 220 110" className="mt-2 h-28 w-full" aria-hidden="true">
        <line x1="24" y1="96" x2="210" y2="96" stroke="#E5E7EB" />
        <line x1="24" y1="12" x2="24" y2="96" stroke="#E5E7EB" />
        <line x1="70" y1="28" x2="70" y2="82" stroke="#636EFA" strokeWidth="2" />
        <rect x="58" y="40" width="24" height="28" fill="#636EFA" opacity="0.35" stroke="#636EFA" />
        <line x1="58" y1="54" x2="82" y2="54" stroke="#636EFA" strokeWidth="2" />
        <line x1="150" y1="22" x2="150" y2="88" stroke="#EF553B" strokeWidth="2" />
        <rect
          x="138"
          y="36"
          width="24"
          height="32"
          fill="#EF553B"
          opacity="0.35"
          stroke="#EF553B"
        />
        <line x1="138" y1="52" x2="162" y2="52" stroke="#EF553B" strokeWidth="2" />
        <text x="70" y="104" textAnchor="middle" fontSize="9" fill="#64748B">
          Female
        </text>
        <text x="150" y="104" textAnchor="middle" fontSize="9" fill="#64748B">
          Male
        </text>
      </svg>
    </div>
  );
}

function GeographyBars() {
  const bars = [
    { label: "France", value: 16, color: "#636EFA" },
    { label: "Germany", value: 32, color: "#EF553B" },
    { label: "Spain", value: 17, color: "#00CC96" },
  ];

  return (
    <div className="rounded-md border border-slate-200 bg-white p-3">
      <p className="text-[11px] font-medium text-slate-700">Churn rate by geography</p>
      <svg viewBox="0 0 220 110" className="mt-2 h-28 w-full" aria-hidden="true">
        <line x1="24" y1="88" x2="210" y2="88" stroke="#E5E7EB" />
        {bars.map((bar, index) => {
          const height = bar.value * 2.2;
          const x = 40 + index * 60;
          return (
            <g key={bar.label}>
              <rect x={x} y={88 - height} width="28" height={height} fill={bar.color} rx="2" />
              <text x={x + 14} y="102" textAnchor="middle" fontSize="9" fill="#64748B">
                {bar.label}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}

function BalanceBars() {
  return (
    <div className="rounded-md border border-slate-200 bg-white p-3">
      <p className="text-[11px] font-medium text-slate-700">Average balance: stayed vs churned</p>
      <svg viewBox="0 0 220 110" className="mt-2 h-28 w-full" aria-hidden="true">
        <line x1="24" y1="88" x2="210" y2="88" stroke="#E5E7EB" />
        <rect x="55" y="42" width="48" height="46" fill="#636EFA" rx="2" />
        <rect x="125" y="28" width="48" height="60" fill="#EF553B" rx="2" />
        <text x="79" y="102" textAnchor="middle" fontSize="9" fill="#64748B">
          Stayed
        </text>
        <text x="149" y="102" textAnchor="middle" fontSize="9" fill="#64748B">
          Churned
        </text>
      </svg>
    </div>
  );
}

function TypeVolumeBars() {
  const bars = [
    { label: "CASH_IN", value: 52, color: "#636EFA" },
    { label: "CASH_OUT", value: 70, color: "#EF553B" },
    { label: "DEBIT", value: 12, color: "#00CC96" },
    { label: "PAYMENT", value: 64, color: "#AB63FA" },
    { label: "TRANSFER", value: 28, color: "#FFA15A" },
  ];

  return (
    <div className="rounded-md border border-slate-200 bg-white p-3">
      <p className="text-[11px] font-medium text-slate-700">Transaction volume by type</p>
      <svg viewBox="0 0 220 110" className="mt-2 h-28 w-full" aria-hidden="true">
        <line x1="24" y1="88" x2="210" y2="88" stroke="#E5E7EB" />
        {bars.map((bar, index) => {
          const height = bar.value;
          const x = 32 + index * 36;
          return (
            <g key={bar.label}>
              <rect x={x} y={88 - height} width="22" height={height} fill={bar.color} rx="2" />
              <text x={x + 11} y="102" textAnchor="middle" fontSize="7" fill="#64748B">
                {bar.label.replace("_", "\n")}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}

function FraudRateBars() {
  const bars = [
    { label: "TRANSFER", value: 76, color: "#EF553B" },
    { label: "CASH_OUT", value: 48, color: "#FFA15A" },
    { label: "CASH_IN", value: 4, color: "#636EFA" },
    { label: "DEBIT", value: 3, color: "#00CC96" },
    { label: "PAYMENT", value: 2, color: "#AB63FA" },
  ];

  return (
    <div className="rounded-md border border-slate-200 bg-white p-3">
      <p className="text-[11px] font-medium text-slate-700">Fraud rate by transaction type</p>
      <svg viewBox="0 0 220 110" className="mt-2 h-28 w-full" aria-hidden="true">
        <line x1="24" y1="88" x2="210" y2="88" stroke="#E5E7EB" />
        {bars.map((bar, index) => {
          const x = 32 + index * 36;
          return (
            <g key={bar.label}>
              <rect
                x={x}
                y={88 - bar.value}
                width="22"
                height={bar.value}
                fill={bar.color}
                rx="2"
              />
            </g>
          );
        })}
      </svg>
    </div>
  );
}

function FraudTimeChart() {
  const path = "M16 70 C 36 68, 52 52, 70 48 S 108 62, 128 40 S 168 28, 204 22";

  return (
    <div className="rounded-md border border-slate-200 bg-white p-3">
      <p className="text-[11px] font-medium text-slate-700">Fraud count per time step</p>
      <svg viewBox="0 0 220 110" className="mt-2 h-28 w-full" aria-hidden="true">
        <line x1="16" y1="92" x2="208" y2="92" stroke="#E5E7EB" />
        <path d={path} fill="none" stroke="#EF553B" strokeWidth="2.4" />
      </svg>
    </div>
  );
}

function PriceLines() {
  const series = [
    { d: "M16 78 C 40 70, 70 62, 100 54 S 160 36, 204 22", color: "#F87171" },
    { d: "M16 72 C 48 68, 80 58, 110 50 S 166 40, 204 30", color: "#FBBF24" },
    { d: "M16 68 C 50 64, 84 56, 120 48 S 170 42, 204 38", color: "#60A5FA" },
    { d: "M16 64 C 52 60, 88 54, 124 50 S 172 46, 204 44", color: "#34D399" },
    { d: "M16 60 C 54 58, 90 52, 128 48 S 174 46, 204 42", color: "#A78BFA" },
  ];

  return (
    <div className="rounded-md border border-slate-200 bg-white p-3">
      <p className="text-[11px] font-medium text-slate-700">
        Growth of $1 at the start of the window
      </p>
      <svg viewBox="0 0 220 110" className="mt-2 h-28 w-full" aria-hidden="true">
        <line x1="16" y1="92" x2="208" y2="92" stroke="#E5E7EB" />
        {series.map((line) => (
          <path key={line.color} d={line.d} fill="none" stroke={line.color} strokeWidth="2" />
        ))}
      </svg>
      <div className="mt-1 flex flex-wrap gap-2 text-[9px] text-slate-500">
        <span className="inline-flex items-center gap-1">
          <span className="h-1.5 w-3 rounded-full bg-[#60A5FA]" /> AAPL
        </span>
        <span className="inline-flex items-center gap-1">
          <span className="h-1.5 w-3 rounded-full bg-[#34D399]" /> MSFT
        </span>
        <span className="inline-flex items-center gap-1">
          <span className="h-1.5 w-3 rounded-full bg-[#A78BFA]" /> GOOGL
        </span>
        <span className="inline-flex items-center gap-1">
          <span className="h-1.5 w-3 rounded-full bg-[#F87171]" /> NVDA
        </span>
        <span className="inline-flex items-center gap-1">
          <span className="h-1.5 w-3 rounded-full bg-[#FBBF24]" /> TSLA
        </span>
      </div>
    </div>
  );
}

function SmaChart() {
  return (
    <div className="rounded-md border border-slate-200 bg-white p-3">
      <p className="text-[11px] font-medium text-slate-700">10-day vs 50-day SMA</p>
      <svg viewBox="0 0 220 110" className="mt-2 h-28 w-full" aria-hidden="true">
        <line x1="16" y1="92" x2="208" y2="92" stroke="#E5E7EB" />
        <path
          d="M16 70 C 50 66, 80 58, 110 50 S 160 44, 204 36"
          fill="none"
          stroke="#94A3B8"
          strokeWidth="1.4"
        />
        <path
          d="M16 74 C 52 68, 86 60, 118 52 S 164 46, 204 40"
          fill="none"
          stroke="#FB923C"
          strokeWidth="2"
        />
        <path
          d="M16 78 C 56 72, 92 64, 124 56 S 168 50, 204 46"
          fill="none"
          stroke="#A78BFA"
          strokeWidth="2"
        />
        <polygon points="92,48 96,56 88,56" fill="#34D399" />
        <polygon points="158,50 154,42 162,42" fill="#F87171" />
      </svg>
    </div>
  );
}

function BollingerChart() {
  return (
    <div className="rounded-md border border-slate-200 bg-white p-3">
      <p className="text-[11px] font-medium text-slate-700">Bollinger bands (20-day, 2σ)</p>
      <svg viewBox="0 0 220 110" className="mt-2 h-28 w-full" aria-hidden="true">
        <line x1="16" y1="92" x2="208" y2="92" stroke="#E5E7EB" />
        <path d="M16 42 C 70 28, 130 36, 204 24" fill="none" stroke="#FB923C" strokeWidth="1" />
        <path d="M16 82 C 70 74, 130 70, 204 64" fill="none" stroke="#A78BFA" strokeWidth="1" />
        <path d="M16 62 C 70 52, 130 54, 204 44" fill="none" stroke="#60A5FA" strokeWidth="1.5" />
        <path d="M16 58 C 70 48, 130 50, 204 40" fill="none" stroke="#64748B" strokeWidth="1.4" />
      </svg>
    </div>
  );
}

function FrontierChart() {
  const dots = [
    [40, 70],
    [52, 64],
    [64, 58],
    [76, 54],
    [88, 50],
    [100, 48],
    [112, 46],
    [124, 52],
    [136, 58],
    [148, 62],
    [58, 72],
    [90, 66],
    [118, 60],
    [70, 48],
    [96, 42],
  ];

  return (
    <div className="rounded-md border border-slate-200 bg-white p-3">
      <p className="text-[11px] font-medium text-slate-700">
        Feasible set (25,000 long-only books)
      </p>
      <svg viewBox="0 0 220 110" className="mt-2 h-28 w-full" aria-hidden="true">
        <line x1="24" y1="96" x2="210" y2="96" stroke="#E5E7EB" />
        <line x1="24" y1="12" x2="24" y2="96" stroke="#E5E7EB" />
        {dots.map(([x, y]) => (
          <circle key={`${x}-${y}`} cx={x} cy={y} r="3" fill="#34D399" opacity="0.7" />
        ))}
        <circle cx="96" cy="42" r="5" fill="#FBBF24" />
        <circle cx="70" cy="48" r="5" fill="#60A5FA" />
      </svg>
    </div>
  );
}

function DashboardCharts({ dashboard }: { dashboard: ShowcaseDashboard }) {
  if (dashboard.id === "churn") {
    const creditBars = [4, 8, 14, 22, 34, 48, 62, 70, 66, 54, 40, 28, 18, 12, 8, 5, 3, 2];
    return (
      <>
        <Histogram
          title="Distribution of credit scores"
          bars={creditBars}
          color="#636EFA"
          xLabel="Credit score"
        />
        <BoxPlotChart />
        <BalanceBars />
        <GeographyBars />
      </>
    );
  }

  if (dashboard.id === "fraud") {
    const amountBars = [4, 10, 22, 40, 62, 70, 54, 36, 22, 14, 10, 8, 6, 5, 4, 3, 2, 2];
    return (
      <>
        <TypeVolumeBars />
        <FraudRateBars />
        <Histogram
          title="Log(amount + 1)"
          bars={amountBars}
          color="#AB63FA"
          xLabel="log(amount + 1)"
        />
        <FraudTimeChart />
      </>
    );
  }

  if (dashboard.id === "stocks") {
    return (
      <>
        <PriceLines />
        <SmaChart />
        <BollingerChart />
        <FrontierChart />
      </>
    );
  }

  const salesBars = [8, 18, 32, 48, 62, 70, 54, 36, 22, 16, 12, 9, 7, 5, 4, 3, 3, 2];

  const cogsBars = [6, 14, 28, 44, 58, 66, 50, 34, 24, 18, 13, 10, 8, 6, 5, 4, 3, 2];
  return (
    <>
      <Histogram
        title="Distribution of sales"
        bars={salesBars}
        color="#636EFA"
        xLabel="Sales (EUR)"
      />
      <Histogram title="Distribution of COGS" bars={cogsBars} color="#EF553B" xLabel="COGS (EUR)" />
      <ScatterChart />
      <ForecastChart />
    </>
  );
}

function DashboardVisual({ dashboard }: { dashboard: ShowcaseDashboard }) {
  return (
    <div className="grid grid-cols-[7.5rem_minmax(0,1fr)] bg-[#F0F2F6] text-left sm:grid-cols-[9.5rem_minmax(0,1fr)]">
      <aside className="border-r border-slate-200 bg-[#F0F2F6] p-3 sm:p-4">
        <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">Filters</p>
        <div className="mt-3 space-y-2 text-[10px] text-slate-600">
          {dashboard.filters.map((label) => (
            <div key={label} className="rounded border border-slate-200 bg-white px-2 py-1.5">
              {label}
            </div>
          ))}
          <div className="rounded border border-slate-200 bg-white px-2 py-1.5">
            {dashboard.filterExtra}
          </div>
          <p className="pt-1 text-[9px] text-slate-400">{dashboard.filterCaption}</p>
        </div>
      </aside>

      <div className="bg-white p-3 sm:p-5">
        <p className="text-base font-semibold text-slate-800 sm:text-lg">{dashboard.title}</p>
        <p className="mt-1 text-[11px] text-slate-500 sm:text-xs">{dashboard.subtitle}</p>

        <div className="mt-4 grid grid-cols-2 gap-2 lg:grid-cols-4">
          {dashboard.kpis.map((kpi) => (
            <div
              key={kpi.label}
              className="rounded-md border border-slate-100 bg-slate-50 px-3 py-2"
            >
              <p className="text-[10px] text-slate-500">{kpi.label}</p>
              <p className="mt-0.5 text-sm font-semibold text-slate-800 sm:text-base">
                {kpi.value}
              </p>
            </div>
          ))}
        </div>

        <div className="mt-4 flex flex-wrap gap-x-4 gap-y-1 border-b border-slate-200 text-[11px]">
          {dashboard.tabs.map((tab, index) => (
            <span
              key={tab}
              className={
                index === 0
                  ? "border-b-2 border-[#FF4B4B] pb-2 font-medium text-slate-800"
                  : "pb-2 text-slate-400"
              }
            >
              {tab}
            </span>
          ))}
        </div>

        <div className="mt-4 grid gap-3 md:grid-cols-2">
          <DashboardCharts dashboard={dashboard} />
        </div>
      </div>
    </div>
  );
}

export function DashboardPreview({ dashboard }: { dashboard: ShowcaseDashboard }) {
  const [showLive, setShowLive] = useState(false);

  return (
    <div className="overflow-hidden rounded-2xl border border-primary/25 bg-card shadow-glow">
      <div className="flex items-center gap-3 border-b border-border/70 bg-background/80 px-4 py-2.5">
        <div className="flex gap-1.5" aria-hidden="true">
          <span className="h-2.5 w-2.5 rounded-full bg-red-400/80" />
          <span className="h-2.5 w-2.5 rounded-full bg-amber-400/80" />
          <span className="h-2.5 w-2.5 rounded-full bg-primary/80" />
        </div>
        <a
          href={dashboard.href}
          target="_blank"
          rel="noreferrer"
          className="min-w-0 truncate rounded-md border border-border/70 bg-muted/40 px-3 py-1 text-xs text-muted-foreground hover:text-primary"
        >
          {dashboard.href.replace(/\/$/, "")}
        </a>
        <a
          href={dashboard.href}
          target="_blank"
          rel="noreferrer"
          className="ml-auto inline-flex shrink-0 items-center gap-1 text-xs font-medium text-primary hover:underline"
        >
          Open live app <ExternalLink className="h-3 w-3" />
        </a>
      </div>

      {showLive ? (
        <iframe
          title={dashboard.title}
          src={dashboard.embedHref}
          className="h-[min(44rem,75vh)] w-full bg-white"
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
        />
      ) : (
        <a
          href={dashboard.href}
          target="_blank"
          rel="noreferrer"
          className="group relative block"
          aria-label={`Open the live ${dashboard.title} in a new tab`}
        >
          <DashboardVisual dashboard={dashboard} />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-background/80 via-transparent to-transparent opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100" />
          <span className="pointer-events-none absolute bottom-4 left-1/2 inline-flex -translate-x-1/2 items-center gap-2 rounded-full border border-primary/40 bg-background/90 px-4 py-2 text-sm font-medium text-foreground opacity-0 shadow-glow-sm backdrop-blur-md transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100">
            Open live dashboard <ExternalLink className="h-4 w-4" />
          </span>
        </a>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border/70 bg-background/60 px-4 py-3">
        <p className="text-xs text-muted-foreground">
          {showLive
            ? "Live Streamlit embed. The cloud app may take a moment to wake."
            : "Static preview of the deployed app. Click the frame or open the live dashboard."}
        </p>
        <div className="flex flex-wrap gap-2">
          {showLive ? (
            <Button type="button" size="sm" variant="outline" onClick={() => setShowLive(false)}>
              Show preview
            </Button>
          ) : (
            <Button type="button" size="sm" variant="outline" onClick={() => setShowLive(true)}>
              <MonitorPlay /> Preview live here
            </Button>
          )}
          <Button asChild size="sm">
            <a href={dashboard.href} target="_blank" rel="noreferrer">
              Open live dashboard <ExternalLink />
            </a>
          </Button>
        </div>
      </div>
    </div>
  );
}
