import { useState } from "react";
import { formatFollowers } from "@/utils/formatters";
import { TrendingUp, Calendar, ArrowUpRight } from "lucide-react";

interface StatHistoryPoint {
  month: string;
  followers: number;
  following: number;
  avg_likes?: number;
  avg_views?: number;
  total_likes?: number;
}

interface StatChartProps {
  history: StatHistoryPoint[];
}

type MetricKey = "followers" | "avg_views" | "avg_likes";

export function StatChart({ history }: StatChartProps) {
  const [metric, setMetric] = useState<MetricKey>("followers");

  if (!history || history.length < 2) {
    return (
      <div className="p-8 text-center text-sm text-[var(--text)] opacity-60 border border-[var(--border)] rounded-2xl">
        Not enough historical data to generate growth charts.
      </div>
    );
  }

  // Reverse history if it's from newest to oldest, to plot chronologically
  const sortedHistory = [...history].sort((a, b) => a.month.localeCompare(b.month));

  const getMetricLabel = (key: MetricKey) => {
    switch (key) {
      case "followers": return "Followers";
      case "avg_views": return "Avg Views";
      case "avg_likes": return "Avg Likes";
    }
  };

  const getMetricColor = (key: MetricKey) => {
    switch (key) {
      case "followers": return { stroke: "#8b2cf5", fill: "url(#gradient-purple)" };
      case "avg_views": return { stroke: "#00f2fe", fill: "url(#gradient-cyan)" };
      case "avg_likes": return { stroke: "#fe0979", fill: "url(#gradient-pink)" };
    }
  };

  // Get data points for selected metric
  const points = sortedHistory.map((d) => ({
    label: d.month,
    value: d[metric] || d.followers || 0, // fallback
  }));

  const values = points.map((p) => p.value);
  const maxVal = Math.max(...values) * 1.05; // 5% padding at top
  const minVal = Math.min(...values) * 0.95; // 5% padding at bottom
  const valRange = maxVal - minVal || 1;

  // SVG dimensions
  const svgWidth = 600;
  const svgHeight = 240;
  const paddingLeft = 60;
  const paddingRight = 30;
  const paddingTop = 20;
  const paddingBottom = 40;

  const chartWidth = svgWidth - paddingLeft - paddingRight;
  const chartHeight = svgHeight - paddingTop - paddingBottom;

  // Map coordinates
  const coords = points.map((p, i) => {
    const x = paddingLeft + (i / (points.length - 1)) * chartWidth;
    const y = paddingTop + chartHeight - ((p.value - minVal) / valRange) * chartHeight;
    return { x, y, value: p.value, label: p.label };
  });

  // Build SVG Path String for the line
  const pathD = coords.reduce((acc, coord, i) => {
    if (i === 0) return `M ${coord.x} ${coord.y}`;
    return `${acc} L ${coord.x} ${coord.y}`;
  }, "");

  // Build SVG Path String for the filled area
  const areaD = coords.length > 0 
    ? `${pathD} L ${coords[coords.length - 1].x} ${paddingTop + chartHeight} L ${coords[0].x} ${paddingTop + chartHeight} Z`
    : "";

  const themeColors = getMetricColor(metric);

  // Calculations for growth rate (latest vs first)
  const firstVal = values[0];
  const lastVal = values[values.length - 1];
  const growth = lastVal - firstVal;
  const growthRate = firstVal > 0 ? (growth / firstVal) * 100 : 0;

  return (
    <div className="glass-card p-6 flex flex-col text-left h-full">
      {/* Title & Filters */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
        <div>
          <h3 className="text-lg font-extrabold text-[var(--text-h)] flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-[var(--accent)]" />
            <span>Growth & Engagement Trends</span>
          </h3>
          <p className="text-xs text-[var(--text)] opacity-75 mt-0.5">
            Historical analytics compiled over the last {history.length} months
          </p>
        </div>

        {/* Tab filters */}
        <div className="flex bg-[var(--bg)] p-1 rounded-xl border border-[var(--border)] shrink-0 self-stretch sm:self-auto justify-between">
          {(["followers", "avg_views", "avg_likes"] as MetricKey[]).map((key) => {
            const hasData = sortedHistory.some((h) => h[key] !== undefined && h[key]! > 0);
            if (!hasData && key !== "followers") return null;

            return (
              <button
                key={key}
                onClick={() => setMetric(key)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                  metric === key
                    ? "bg-[var(--bg-card)] text-[var(--text-h)] shadow-sm border border-[var(--border)]"
                    : "text-[var(--text)] opacity-75 hover:opacity-100"
                }`}
              >
                {getMetricLabel(key)}
              </button>
            );
          })}
        </div>
      </div>

      {/* Summary Stat Banner */}
      <div className="grid grid-cols-2 gap-4 mb-6 p-4 rounded-2xl bg-[var(--bg)] border border-[var(--border)]">
        <div>
          <div className="text-[10px] uppercase font-bold text-[var(--text)] opacity-60 tracking-wider">Latest Value</div>
          <div className="text-lg font-black text-[var(--text-h)] mt-0.5">
            {formatFollowers(lastVal)}
          </div>
        </div>
        <div>
          <div className="text-[10px] uppercase font-bold text-[var(--text)] opacity-60 tracking-wider">Growth Delta</div>
          <div className="text-lg font-black text-emerald-500 flex items-center mt-0.5">
            <span>{growth >= 0 ? "+" : ""}{formatFollowers(growth)}</span>
            <span className="text-xs font-semibold ml-1.5 bg-emerald-500/10 px-1.5 py-0.5 rounded-md flex items-center">
              <ArrowUpRight className="w-3 h-3 stroke-[2.5px] mr-0.5" />
              {growthRate.toFixed(1)}%
            </span>
          </div>
        </div>
      </div>

      {/* Line Chart rendering */}
      <div className="w-full overflow-x-auto select-none">
        <div className="min-w-[550px] relative">
          <svg 
            viewBox={`0 0 ${svgWidth} ${svgHeight}`} 
            className="w-full h-auto overflow-visible"
          >
            <defs>
              {/* Gradients */}
              <linearGradient id="gradient-purple" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#8b2cf5" stopOpacity="0.4" />
                <stop offset="100%" stopColor="#8b2cf5" stopOpacity="0.0" />
              </linearGradient>
              <linearGradient id="gradient-cyan" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#00f2fe" stopOpacity="0.4" />
                <stop offset="100%" stopColor="#00f2fe" stopOpacity="0.0" />
              </linearGradient>
              <linearGradient id="gradient-pink" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#fe0979" stopOpacity="0.4" />
                <stop offset="100%" stopColor="#fe0979" stopOpacity="0.0" />
              </linearGradient>
            </defs>

            {/* Horizontal Grid lines */}
            {[0, 0.25, 0.5, 0.75, 1].map((ratio, i) => {
              const y = paddingTop + ratio * chartHeight;
              const value = maxVal - ratio * valRange;
              return (
                <g key={i} className="opacity-40">
                  <line 
                    x1={paddingLeft} 
                    y1={y} 
                    x2={svgWidth - paddingRight} 
                    y2={y} 
                    stroke="var(--border)" 
                    strokeWidth="1"
                    strokeDasharray="4 4"
                  />
                  <text 
                    x={paddingLeft - 8} 
                    y={y + 4} 
                    textAnchor="end" 
                    className="fill-[var(--text)] text-[10px] font-mono opacity-80"
                  >
                    {formatFollowers(value)}
                  </text>
                </g>
              );
            })}

            {/* Filled Area */}
            {areaD && (
              <path 
                d={areaD} 
                fill={themeColors.fill} 
                className="transition-all duration-500"
              />
            )}

            {/* Line Path */}
            {pathD && (
              <path 
                d={pathD} 
                fill="none" 
                stroke={themeColors.stroke} 
                strokeWidth="3" 
                strokeLinecap="round" 
                strokeLinejoin="round"
                className="chart-line transition-all duration-500"
              />
            )}

            {/* Data Dots & Hover Labels */}
            {coords.map((coord, i) => (
              <g key={i} className="group/node">
                {/* Invisible larger circle for easy hover */}
                <circle 
                  cx={coord.x} 
                  cy={coord.y} 
                  r="12" 
                  fill="transparent" 
                  className="cursor-pointer" 
                />
                {/* Visual Circle */}
                <circle 
                  cx={coord.x} 
                  cy={coord.y} 
                  r="5" 
                  fill="var(--bg)" 
                  stroke={themeColors.stroke} 
                  strokeWidth="3" 
                  className="chart-point transition-all duration-300 group-hover/node:r-7 cursor-pointer"
                />
                
                {/* X-axis labels (Months) */}
                <text 
                  x={coord.x} 
                  y={svgHeight - 12} 
                  textAnchor="middle" 
                  className="fill-[var(--text)] text-[10px] font-semibold opacity-70"
                >
                  {coord.label.split("-")[1]}
                </text>
                <text 
                  x={coord.x} 
                  y={svgHeight - 2} 
                  textAnchor="middle" 
                  className="fill-[var(--text)] text-[8px] font-mono opacity-50"
                >
                  {coord.label.split("-")[0]}
                </text>

                {/* Floating Tooltip/Value Label on node hover */}
                <g className="opacity-0 group-hover/node:opacity-100 transition-opacity duration-200 pointer-events-none">
                  {/* Tooltip Background */}
                  <rect
                    x={coord.x - 45}
                    y={coord.y - 32}
                    width="90"
                    height="20"
                    rx="6"
                    fill="var(--text-h)"
                    className="shadow-md"
                  />
                  {/* Tooltip text */}
                  <text
                    x={coord.x}
                    y={coord.y - 18}
                    textAnchor="middle"
                    fill="var(--bg)"
                    className="text-[9px] font-black font-mono"
                  >
                    {formatFollowers(coord.value)}
                  </text>
                  {/* Small tooltip indicator arrow */}
                  <path
                    d={`M ${coord.x - 4} ${coord.y - 12} L ${coord.x} ${coord.y - 8} L ${coord.x + 4} ${coord.y - 12} Z`}
                    fill="var(--text-h)"
                  />
                </g>
              </g>
            ))}
          </svg>
        </div>
      </div>
      
      {/* Footer Info */}
      <div className="flex items-center gap-1.5 mt-4 text-[10px] text-[var(--text)] opacity-60">
        <Calendar className="w-3.5 h-3.5" />
        <span>X-axis values denote calendar month. Hover points to view exact counts.</span>
      </div>
    </div>
  );
}
